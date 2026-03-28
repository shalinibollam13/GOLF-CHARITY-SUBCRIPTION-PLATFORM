import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { generateAlgorithmicDrawNumbers, generateRandomDrawNumbers, getWinningTier, matchCount } from "@/lib/services/scoring";
import { logAndSendNotification } from "@/lib/services/notifications";
import { monthKey } from "@/lib/utils";

const schema = z.object({
  logic: z.enum(["random", "algorithmic"])
});

interface ProfileScoreRecord {
  score: number;
  played_at: string;
}

interface PublishProfile {
  id: string;
  email: string | null;
  golf_scores?: ProfileScoreRecord[];
}

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draw logic" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const [{ data: subscriptions }, { data: transactions }, { data: usersWithScores }, { data: existingDraw }] = await Promise.all([
    supabase.from("subscriptions").select("user_id").eq("status", "active"),
    supabase.from("subscription_transactions").select("prize_pool_amount_cents"),
    supabase.from("profiles").select("id, email, golf_scores(score, played_at)"),
    supabase.from("draws").select("*").eq("draw_month", `${monthKey()}-01`).maybeSingle()
  ]);

  const typedProfiles = (usersWithScores ?? []) as PublishProfile[];
  const scorePopulation = typedProfiles.flatMap((user) => (user.golf_scores ?? []).map((score) => score.score));
  const drawNumbers =
    parsed.data.logic === "algorithmic" ? generateAlgorithmicDrawNumbers(scorePopulation) : generateRandomDrawNumbers();
  const activeUserIds = new Set((subscriptions ?? []).map((item) => item.user_id));
  const prizePoolCents = (transactions ?? []).reduce((sum, item) => sum + item.prize_pool_amount_cents, 0);
  const rollover = existingDraw?.rollover_jackpot_cents ?? 0;
  const totalFivePool = Math.round(prizePoolCents * 0.4) + rollover;
  const totalFourPool = Math.round(prizePoolCents * 0.35);
  const totalThreePool = Math.round(prizePoolCents * 0.25);

  const eligibleEntries = typedProfiles
    .filter((user) => activeUserIds.has(user.id))
    .map((user) => {
      const latestScores = [...(user.golf_scores ?? [])]
        .sort((a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime())
        .slice(0, 5)
        .map((score) => score.score)
        .sort((a: number, b: number) => a - b);
      const matched = matchCount(latestScores, drawNumbers);
      return {
        userId: user.id,
        email: user.email,
        entryNumbers: latestScores,
        matchedCount: matched,
        tier: getWinningTier(matched)
      };
    })
    .filter((entry) => entry.entryNumbers.length === 5);

  const tierCounts = {
    5: eligibleEntries.filter((entry) => entry.tier === 5).length,
    4: eligibleEntries.filter((entry) => entry.tier === 4).length,
    3: eligibleEntries.filter((entry) => entry.tier === 3).length
  };

  const { data: draw } = await supabase
    .from("draws")
    .upsert(
      {
        draw_month: `${monthKey()}-01`,
        logic: parsed.data.logic,
        status: "published",
        draw_numbers: drawNumbers,
        active_subscriber_count: activeUserIds.size,
        prize_pool_cents: prizePoolCents,
        rollover_jackpot_cents: tierCounts[5] === 0 ? totalFivePool : 0,
        tier_5_pool_cents: totalFivePool,
        tier_4_pool_cents: totalFourPool,
        tier_3_pool_cents: totalThreePool,
        published_at: new Date().toISOString()
      },
      { onConflict: "draw_month" }
    )
    .select("id")
    .single();

  if (!draw) {
    return NextResponse.json({ error: "Unable to publish draw." }, { status: 500 });
  }

  for (const entry of eligibleEntries) {
    const tier = entry.tier;
    const prize =
      tier === 5 && tierCounts[5] > 0
        ? Math.floor(totalFivePool / tierCounts[5])
        : tier === 4 && tierCounts[4] > 0
          ? Math.floor(totalFourPool / tierCounts[4])
          : tier === 3 && tierCounts[3] > 0
            ? Math.floor(totalThreePool / tierCounts[3])
            : 0;

    const { data: drawEntry } = await supabase
      .from("draw_entries")
      .upsert(
        {
          draw_id: draw.id,
          user_id: entry.userId,
          entry_numbers: entry.entryNumbers,
          matched_count: entry.matchedCount,
          prize_cents: prize
        },
        { onConflict: "draw_id,user_id" }
      )
      .select("id")
      .single();

    if (prize > 0 && drawEntry?.id) {
      await supabase.from("winner_submissions").upsert({
        draw_entry_id: drawEntry.id,
        verification_status: "pending",
        payout_status: "pending"
      });
    }

    if (entry.email) {
      await logAndSendNotification({
        userId: entry.userId,
        email: entry.email,
        type: prize > 0 ? "winner_alert" : "draw_result",
        subject: prize > 0 ? "You have won this month's draw" : "This month's draw results are live",
        body: prize > 0
          ? `<p>Your latest five scores matched ${entry.matchedCount} numbers. Upload proof in the dashboard to complete verification.</p>`
          : `<p>The latest draw has been published. Log in to review your entry and match count.</p>`
      });
    }
  }

  return NextResponse.json({
    message: `Draw published with numbers ${drawNumbers.join(", ")}.`,
    drawId: draw.id
  });
}

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getDashboardSnapshot(userId: string) {
  const supabase = await createSupabaseServerClient();

  const [{ data: profile }, { data: scores }, { data: subscription }, { data: winnings }, { count: drawsEntered }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, role, charity_percentage, selected_charity_id, charities(name)")
        .eq("id", userId)
        .single(),
      supabase
        .from("golf_scores")
        .select("id, score, played_at, created_at")
        .eq("user_id", userId)
        .order("played_at", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("subscriptions")
        .select("status, current_period_end, cancel_at_period_end")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("draw_entries")
        .select("prize_cents, winner_submissions(payout_status)")
        .eq("user_id", userId)
        .gt("prize_cents", 0),
      supabase.from("draw_entries").select("*", { count: "exact", head: true }).eq("user_id", userId)
    ]);

  const totalWon = (winnings ?? []).reduce((sum, item) => sum + item.prize_cents, 0);
  const payoutStatus = (winnings?.[0] as { winner_submissions?: Array<{ payout_status: "pending" | "paid" }> } | undefined)
    ?.winner_submissions?.[0]?.payout_status ?? null;

  return {
    profile,
    scores: scores ?? [],
    subscription,
    metrics: {
      subscriptionStatus: subscription?.status ?? "inactive",
      renewalDate: subscription?.current_period_end ?? null,
      charityName: Array.isArray(profile?.charities) ? profile.charities[0]?.name ?? null : null,
      charityPercentage: profile?.charity_percentage ?? 10,
      drawsEntered: drawsEntered ?? 0,
      upcomingDrawMonth: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      totalWon,
      payoutStatus
    }
  };
}

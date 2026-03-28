import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();

  const [{ count: totalUsers }, { data: transactions }, { data: draws }] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("subscription_transactions").select("amount_cents, charity_amount_cents, prize_pool_amount_cents"),
    supabase.from("draws").select("id, logic, status, prize_pool_cents, rollover_jackpot_cents")
  ]);

  return NextResponse.json({
    totalUsers: totalUsers ?? 0,
    totalRevenue: (transactions ?? []).reduce((sum, item) => sum + item.amount_cents, 0),
    totalCharity: (transactions ?? []).reduce((sum, item) => sum + item.charity_amount_cents, 0),
    totalPrizePool: (transactions ?? []).reduce((sum, item) => sum + item.prize_pool_amount_cents, 0),
    drawStats: draws ?? []
  });
}

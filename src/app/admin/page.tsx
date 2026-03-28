import { DrawControls } from "@/components/admin/admin-tools";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface WinnerAdminRow {
  id: string;
  verification_status: string;
  payout_status: string;
  draw_entries?: { prize_cents?: number | null } | null;
}

export default async function AdminPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [{ count: totalUsers }, { data: charities }, { data: draws }, { data: winners }, { data: transactions }] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("charities").select("*"),
    supabase.from("draws").select("*").order("draw_month", { ascending: false }).limit(6),
    supabase
      .from("winner_submissions")
      .select("id, verification_status, payout_status, draw_entries(prize_cents)")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase.from("subscription_transactions").select("amount_cents, charity_amount_cents, prize_pool_amount_cents")
  ]);

  const totalPrizePool = (transactions ?? []).reduce((sum, item) => sum + item.prize_pool_amount_cents, 0);
  const totalCharity = (transactions ?? []).reduce((sum, item) => sum + item.charity_amount_cents, 0);
  const winnerRows = (winners ?? []) as WinnerAdminRow[];

  return (
    <DashboardShell admin title="Admin dashboard" subtitle="Control draws, content, subscriptions, winners, and analytics.">
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Total users</div>
          <strong>{totalUsers ?? 0}</strong>
        </div>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Total prize pool</div>
          <strong>{formatCurrency(totalPrizePool)}</strong>
        </div>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Charity contributions</div>
          <strong>{formatCurrency(totalCharity)}</strong>
        </div>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Draws tracked</div>
          <strong>{draws?.length ?? 0}</strong>
        </div>
      </div>
      <div className="grid-2">
        <DrawControls />
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Charity listings</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Featured</th>
                <th>Categories</th>
              </tr>
            </thead>
            <tbody>
              {(charities ?? []).map((charity) => (
                <tr key={charity.id}>
                  <td>{charity.name}</td>
                  <td>{charity.featured ? "Yes" : "No"}</td>
                  <td>{charity.categories.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Recent draws</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Logic</th>
                <th>Status</th>
                <th>Numbers</th>
              </tr>
            </thead>
            <tbody>
              {(draws ?? []).map((draw) => (
                <tr key={draw.id}>
                  <td>{draw.draw_month}</td>
                  <td>{draw.logic}</td>
                  <td>{draw.status}</td>
                  <td>{(draw.draw_numbers ?? []).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Winner verification</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Payout</th>
                <th>Prize</th>
              </tr>
            </thead>
            <tbody>
              {winnerRows.map((winner) => (
                <tr key={winner.id}>
                  <td>{winner.verification_status}</td>
                  <td>{winner.payout_status}</td>
                  <td>{formatCurrency(winner.draw_entries?.prize_cents ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}

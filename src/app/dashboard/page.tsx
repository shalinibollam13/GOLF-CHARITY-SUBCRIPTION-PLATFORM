import { CharitySelector } from "@/components/dashboard/charity-selector";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ScoreForm } from "@/components/dashboard/score-form";
import { SubscriptionActions } from "@/components/dashboard/subscription-actions";
import { requireUser } from "@/lib/auth";
import { getDashboardSnapshot } from "@/lib/services/dashboard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Charity } from "@/types/domain";

export const dynamic = "force-dynamic";

interface DashboardEntryRow {
  id: string;
  matched_count: number;
  prize_cents: number;
  draws?: { draw_month?: string | null } | null;
  winner_submissions?: Array<{ verification_status?: string | null; payout_status?: string | null }>;
}

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const [snapshot, charitiesResponse, entriesResponse] = await Promise.all([
    getDashboardSnapshot(user.id),
    supabase.from("charities").select("*").order("featured", { ascending: false }),
    supabase
      .from("draw_entries")
      .select("id, matched_count, prize_cents, draws(draw_month, draw_numbers), winner_submissions(verification_status, payout_status)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
  ]);

  const { metrics } = snapshot;
  const charities = (charitiesResponse.data ?? []) as Charity[];
  const entries = (entriesResponse.data ?? []) as DashboardEntryRow[];
  const firstName = snapshot.profile?.full_name?.split(" ")[0] ?? "there";
  const isAdmin = snapshot.profile?.role === "admin";

  return (
    <DashboardShell
      title={`Welcome back, ${firstName}`}
      subtitle="Track your latest form, stay close to the next draw, and see the impact your membership is creating."
      showAdminLink={isAdmin}
    >
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Your plan</div>
          <strong>{metrics.subscriptionStatus}</strong>
          <div>{metrics.renewalDate ? `Renews ${formatDate(metrics.renewalDate)}` : "Choose a plan to get started"}</div>
        </div>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Your cause</div>
          <strong>{metrics.charityName ?? "No charity selected yet"}</strong>
          <div>
            {metrics.charityName
              ? `${metrics.charityPercentage}% of your membership goes here`
              : "Choose a cause to start making an impact"}
          </div>
        </div>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Your draw journey</div>
          <strong>{metrics.drawsEntered}</strong>
          <div>{metrics.drawsEntered > 0 ? `Next moment: ${metrics.upcomingDrawMonth}` : "Subscribe to start entering draws"}</div>
        </div>
        <div className="card">
          <div style={{ color: "var(--muted)" }}>Winnings to date</div>
          <strong>{formatCurrency(metrics.totalWon)}</strong>
          <div>{metrics.totalWon > 0 ? metrics.payoutStatus ?? "Awaiting payout update" : "Your next great round could change this"}</div>
        </div>
      </div>
      <div className="grid-2">
        <SubscriptionActions />
        <CharitySelector
          charities={charities}
          percentage={snapshot.profile?.charity_percentage ?? 10}
          selectedId={snapshot.profile?.selected_charity_id}
        />
      </div>
      <div className="grid-2" style={{ marginTop: 20 }}>
        <ScoreForm />
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Your latest five rounds</h3>
          {snapshot.scores.length === 0 ? (
            <p style={{ marginBottom: 0, color: "var(--muted)" }}>No scores yet — add your first round to get started.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Date played</th>
                  <th>Stableford score</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.scores.map((score) => (
                  <tr key={score.id}>
                    <td>{formatDate(score.played_at)}</td>
                    <td>{score.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ marginTop: 0 }}>Draw history and winnings</h3>
        {entries.length === 0 ? (
          <p style={{ marginBottom: 0, color: "var(--muted)" }}>No participation yet — subscribe to start entering draws.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Draw month</th>
                <th>Matches</th>
                <th>Prize</th>
                <th>Verification</th>
                <th>Payout</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.draws?.draw_month ? formatDate(entry.draws.draw_month) : "Awaiting release"}</td>
                  <td>{entry.matched_count}</td>
                  <td>{formatCurrency(entry.prize_cents)}</td>
                  <td>{entry.winner_submissions?.[0]?.verification_status ?? "Not needed yet"}</td>
                  <td>{entry.winner_submissions?.[0]?.payout_status ?? "No payout yet"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardShell>
  );
}

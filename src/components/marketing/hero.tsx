import Link from "next/link";
import { ArrowRight, HeartHandshake, Trophy, Zap } from "lucide-react";

export function Hero() {
  return (
    <section className="shell section" style={{ paddingTop: 32 }}>
      <div className="grid-2" style={{ alignItems: "center" }}>
        <div style={{ display: "grid", gap: 18 }}>
          <span className="pill">
            <HeartHandshake size={16} /> Charity-first golf subscription
          </span>
          <h1 style={{ fontSize: "clamp(3rem, 8vw, 5.8rem)", lineHeight: 0.92, margin: 0 }}>
            Play with heart.
            <br />
            Win with purpose.
          </h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "1.1rem", maxWidth: 580 }}>
            Turn every round into something bigger. Share your latest scores, step into monthly prize draws, and back
            the causes that deserve a stronger future.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="cta cta-primary" href="/signup">
              Join the draw <ArrowRight size={16} />
            </Link>
            <Link className="cta cta-secondary" href="#how-it-works">
              Explore the impact
            </Link>
          </div>
        </div>
        <div className="glass" style={{ padding: 24, position: "relative", overflow: "hidden" }}>
          <div style={{ display: "grid", gap: 18 }}>
            <div className="card" style={{ background: "rgba(255,255,255,0.92)" }}>
              <strong>Monthly prize tiers</strong>
              <div className="grid-3" style={{ marginTop: 18 }}>
                <div>
                  <div style={{ color: "var(--muted)" }}>5 Match</div>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>40%</div>
                </div>
                <div>
                  <div style={{ color: "var(--muted)" }}>4 Match</div>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>35%</div>
                </div>
                <div>
                  <div style={{ color: "var(--muted)" }}>3 Match</div>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>25%</div>
                </div>
              </div>
            </div>
            <div className="grid-3">
              <div className="card">
                <Zap size={20} />
                <h3>Every round matters</h3>
                <p style={{ color: "var(--muted)" }}>Your latest five scores shape your story and keep the momentum alive.</p>
              </div>
              <div className="card">
                <Trophy size={20} />
                <h3>Monthly moments</h3>
                <p style={{ color: "var(--muted)" }}>Prize draws bring suspense, celebration, and fresh chances every month.</p>
              </div>
              <div className="card">
                <HeartHandshake size={20} />
                <h3>Impact that stays personal</h3>
                <p style={{ color: "var(--muted)" }}>A meaningful share of every membership flows to the cause you choose.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

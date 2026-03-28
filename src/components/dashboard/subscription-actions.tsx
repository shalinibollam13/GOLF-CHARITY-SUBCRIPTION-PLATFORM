"use client";

import { useState } from "react";

export function SubscriptionActions() {
  const [loading, setLoading] = useState<"monthly" | "yearly" | "portal" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function checkout(interval: "monthly" | "yearly") {
    setError(null);
    setSuccess(null);
    setLoading(interval);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval })
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "We couldn't open checkout right now.");
        return;
      }

      if (data.message) {
        setSuccess(data.message);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      setError("Checkout did not return a payment link. Please try again.");
    } catch {
      setError("We couldn't reach checkout right now. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  async function portal() {
    setError(null);
    setSuccess(null);
    setLoading("portal");
    try {
      const response = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "We couldn't open your plan settings right now.");
        return;
      }

      if (data.message) {
        setSuccess(data.message);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      setError("Your plan settings link was not available. Please try again.");
    } catch {
      setError("We couldn't reach billing right now. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="card" style={{ display: "grid", gap: 12 }}>
      <h3 style={{ marginTop: 0 }}>Your membership</h3>
      <p style={{ margin: 0, color: "var(--muted)" }}>
        Choose the pace that fits you, then manage everything through secure billing whenever you need it.
      </p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button className="cta cta-primary" disabled={loading !== null} onClick={() => checkout("monthly")} type="button">
          {loading === "monthly" ? "Opening..." : "Choose monthly"}
        </button>
        <button className="cta cta-secondary" disabled={loading !== null} onClick={() => checkout("yearly")} type="button">
          {loading === "yearly" ? "Opening..." : "Choose yearly"}
        </button>
        <button className="cta cta-secondary" disabled={loading !== null} onClick={portal} type="button">
          {loading === "portal" ? "Opening..." : "Manage your plan"}
        </button>
      </div>
      {success ? <div style={{ color: "var(--primary-dark)" }}>{success}</div> : null}
      {error ? <div style={{ color: "#b91c1c" }}>{error}</div> : null}
    </div>
  );
}

"use client";

import { useState } from "react";

export function DrawControls() {
  const [logic, setLogic] = useState<"random" | "algorithmic">("random");
  const [message, setMessage] = useState("");

  async function runSimulation() {
    const response = await fetch("/api/admin/draws/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logic })
    });
    const data = await response.json();
    setMessage(`Simulation numbers: ${data.drawNumbers?.join(", ") ?? "unavailable"}`);
  }

  async function publish() {
    const response = await fetch("/api/admin/draws/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logic })
    });
    const data = await response.json();
    setMessage(data.message ?? "Draw published");
  }

  return (
    <div className="card" style={{ display: "grid", gap: 14 }}>
      <div>
        <h3 style={{ marginTop: 0 }}>Draw controls</h3>
        <p style={{ marginBottom: 0, color: "var(--muted)" }}>
          Simulate before publishing. Jackpot rolls into the next month when there is no 5-match winner.
        </p>
      </div>
      <label className="field">
        <span>Draw logic</span>
        <select onChange={(event) => setLogic(event.target.value as "random" | "algorithmic")} value={logic}>
          <option value="random">Random</option>
          <option value="algorithmic">Algorithmic</option>
        </select>
      </label>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button className="cta cta-secondary" onClick={runSimulation} type="button">
          Preview the draw
        </button>
        <button className="cta cta-primary" onClick={publish} type="button">
          Release results
        </button>
      </div>
      {message ? <div style={{ color: "var(--primary-dark)" }}>{message}</div> : null}
    </div>
  );
}

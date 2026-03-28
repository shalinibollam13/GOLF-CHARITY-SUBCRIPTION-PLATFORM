"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function ScoreForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function submit(formData: FormData) {
    setError(null);
    const response = await fetch("/api/scores", {
      method: "POST",
      body: JSON.stringify({
        score: Number(formData.get("score")),
        playedAt: formData.get("playedAt")
      }),
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Unable to save score");
      return;
    }

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form action={submit} className="card" style={{ display: "grid", gap: 16 }}>
      <div>
        <h3 style={{ marginTop: 0 }}>Add your next score</h3>
        <p style={{ marginBottom: 0, color: "var(--muted)" }}>
          Enter a Stableford score and the date you played. We keep your latest five rounds ready for the next draw.
        </p>
      </div>
      <div className="grid-2">
        <label className="field">
          <span>Score</span>
          <input name="score" type="number" min={1} max={45} required />
        </label>
        <label className="field">
          <span>Date played</span>
          <input name="playedAt" type="date" required />
        </label>
      </div>
      {error ? <div style={{ color: "#b91c1c" }}>{error}</div> : null}
      <button className="cta cta-primary" disabled={isPending} type="submit">
        {isPending ? "Holding your round..." : "Add your score"}
      </button>
    </form>
  );
}

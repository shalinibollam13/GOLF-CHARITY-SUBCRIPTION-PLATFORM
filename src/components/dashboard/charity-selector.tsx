"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Charity } from "@/types/domain";

export function CharitySelector({
  charities,
  selectedId,
  percentage
}: {
  charities: Charity[];
  selectedId?: string | null;
  percentage?: number;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function submit(formData: FormData) {
    setError(null);
    const response = await fetch("/api/charities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        charityId: formData.get("charityId"),
        charityPercentage: Number(formData.get("charityPercentage"))
      })
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Unable to save charity");
      return;
    }

    router.refresh();
  }

  return (
    <form action={submit} className="card" style={{ display: "grid", gap: 16 }}>
      <div>
        <h3 style={{ marginTop: 0 }}>Choose the cause you play for</h3>
        <p style={{ marginBottom: 0, color: "var(--muted)" }}>
          Start with at least 10% of your membership going to a cause that feels personal, then increase it anytime.
        </p>
      </div>
      <label className="field">
        <span>Charity</span>
        <select name="charityId" defaultValue={selectedId ?? ""} required>
          <option value="" disabled>
            Select a charity
          </option>
          {charities.map((charity) => (
            <option key={charity.id} value={charity.id}>
              {charity.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Your impact percentage</span>
        <input defaultValue={percentage ?? 10} max={100} min={10} name="charityPercentage" type="number" required />
      </label>
      {error ? <div style={{ color: "#b91c1c" }}>{error}</div> : null}
      <button className="cta cta-primary" type="submit">
        Support this cause
      </button>
    </form>
  );
}

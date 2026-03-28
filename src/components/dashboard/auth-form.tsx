"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    const supabase = createSupabaseBrowserClient();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const fullName = String(formData.get("fullName") ?? "");

    const response =
      mode === "signup"
        ? await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } }
          })
        : await supabase.auth.signInWithPassword({ email, password });

    if (response.error) {
      setLoading(false);
      setError(response.error.message);
      return;
    }

    if (mode === "signup" && !response.data.session) {
      setLoading(false);
      setSuccess("Account created. Please verify your email from Supabase before logging in.");
      return;
    }

    setLoading(false);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form
      action={onSubmit}
      className="card"
      style={{ width: "min(460px, 100%)", margin: "40px auto", display: "grid", gap: 16 }}
    >
      <h1 style={{ margin: 0 }}>{mode === "signup" ? "Create your place in the draw" : "Welcome back"}</h1>
      <p style={{ margin: 0, color: "var(--muted)" }}>
        {mode === "signup"
          ? "Join a membership built around competition, generosity, and the causes worth showing up for."
          : "Step back into your dashboard to follow your scores, your draw moments, and the good you are backing."}
      </p>
      {mode === "signup" ? (
        <label className="field">
          <span>Your name</span>
          <input name="fullName" required />
        </label>
      ) : null}
      <label className="field">
        <span>Email address</span>
        <input name="email" type="email" required />
      </label>
      <label className="field">
        <span>{mode === "signup" ? "Create a password" : "Password"}</span>
        <input name="password" type="password" minLength={8} required />
      </label>
      {success ? <div style={{ color: "var(--primary-dark)" }}>{success}</div> : null}
      {error ? <div style={{ color: "#b91c1c" }}>{error}</div> : null}
      <button className="cta cta-primary" disabled={loading} type="submit">
        {loading ? "Just a moment..." : mode === "signup" ? "Start your journey" : "Enter your dashboard"}
      </button>
    </form>
  );
}

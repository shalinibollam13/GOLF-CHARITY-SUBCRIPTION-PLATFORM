import Link from "next/link";

export function Header() {
  return (
    <header className="shell" style={{ padding: "24px 0" }}>
      <div
        className="glass"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px" }}
      >
        <Link href="/" style={{ fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Fairway Forward
        </Link>
        <nav style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <Link href="/charities">Charities</Link>
          <Link href="/login">Login</Link>
          <Link className="cta cta-primary" href="/signup">
            Subscribe
          </Link>
        </nav>
      </div>
    </header>
  );
}

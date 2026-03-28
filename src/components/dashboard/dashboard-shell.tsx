import Link from "next/link";

export function DashboardShell({
  title,
  subtitle,
  children,
  admin,
  showAdminLink
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  admin?: boolean;
  showAdminLink?: boolean;
}) {
  return (
    <div className="shell section" style={{ paddingTop: 28 }}>
      <div
        className="glass"
        style={{ padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}
      >
        <div>
          <div style={{ fontSize: 14, color: "var(--muted)" }}>{admin ? "Admin control center" : "Member dashboard"}</div>
          <h1 style={{ margin: "6px 0 0" }}>{title}</h1>
          <p style={{ margin: "8px 0 0", color: "var(--muted)" }}>{subtitle}</p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {!admin ? <Link className="cta cta-secondary" href="/charities">Explore the impact</Link> : null}
          {admin || showAdminLink ? (
            <Link className="cta cta-primary" href={admin ? "/dashboard" : "/admin"}>
              {admin ? "Member view" : "Open admin panel"}
            </Link>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}

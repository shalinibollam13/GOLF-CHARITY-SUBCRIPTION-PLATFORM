import { Header } from "@/components/marketing/header";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CharitiesPage() {
  const supabase = await createSupabaseServerClient();
  const { data: charities } = await supabase.from("charities").select("*").order("featured", { ascending: false });

  return (
    <>
      <Header />
      <section className="shell section">
        <div className="section-head">
          <span className="pill">Charity directory</span>
          <h2>Play for something bigger</h2>
          <p>
            Every membership carries real weight. Discover the causes doing meaningful work and choose the one you want
            your game to stand behind.
          </p>
        </div>
        <div className="grid-3">
          {(charities ?? []).map((charity) => (
            <article className="card" key={charity.id}>
              <div style={{ color: "var(--accent)", fontWeight: 700 }}>{charity.featured ? "Cause spotlight" : "Charity partner"}</div>
              <h3>{charity.name}</h3>
              <p style={{ color: "var(--muted)" }}>{charity.description}</p>
              <div style={{ color: "var(--muted)" }}>Upcoming moments: {(charity.upcoming_events ?? []).length}</div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

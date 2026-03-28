import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  shortDescription: z.string().min(10),
  description: z.string().min(20),
  featured: z.boolean().default(false),
  categories: z.array(z.string()).default([])
});

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid charity payload." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("charities").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    short_description: parsed.data.shortDescription,
    description: parsed.data.description,
    featured: parsed.data.featured,
    categories: parsed.data.categories
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

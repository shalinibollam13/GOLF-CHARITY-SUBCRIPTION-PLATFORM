import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const scoreSchema = z.object({
  score: z.number().min(1).max(45),
  playedAt: z.string().min(1)
});

export async function POST(request: Request) {
  const user = await requireUser();
  const body = await request.json();
  const parsed = scoreSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Score must be between 1 and 45 with a valid date." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("golf_scores").insert({
    user_id: user.id,
    score: parsed.data.score,
    played_at: parsed.data.playedAt
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

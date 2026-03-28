import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { generateAlgorithmicDrawNumbers, generateRandomDrawNumbers } from "@/lib/services/scoring";
import { monthKey } from "@/lib/utils";

const schema = z.object({
  logic: z.enum(["random", "algorithmic"])
});

export async function POST(request: Request) {
  const admin = await requireAdmin();
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draw logic" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: allScores } = await supabase.from("golf_scores").select("score");
  const scores = (allScores ?? []).map((item) => item.score);
  const drawNumbers =
    parsed.data.logic === "algorithmic" ? generateAlgorithmicDrawNumbers(scores) : generateRandomDrawNumbers();

  await supabase.from("draws").upsert(
    {
      draw_month: `${monthKey()}-01`,
      logic: parsed.data.logic,
      status: "simulated",
      simulation_numbers: drawNumbers,
      created_by: admin.id
    },
    { onConflict: "draw_month" }
  );

  return NextResponse.json({ drawNumbers });
}

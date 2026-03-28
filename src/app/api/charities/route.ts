import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const charitySchema = z.object({
  charityId: z.string().uuid(),
  charityPercentage: z.number().min(10).max(100)
});

export async function POST(request: Request) {
  const user = await requireUser();
  const body = await request.json();
  const parsed = charitySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Select a charity and set at least a 10% contribution." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      selected_charity_id: parsed.data.charityId,
      charity_percentage: parsed.data.charityPercentage
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

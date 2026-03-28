import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  verificationStatus: z.enum(["pending", "approved", "rejected"]).optional(),
  payoutStatus: z.enum(["pending", "paid"]).optional(),
  adminNotes: z.string().optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid winner update payload." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("winner_submissions")
    .update({
      verification_status: parsed.data.verificationStatus,
      payout_status: parsed.data.payoutStatus,
      admin_notes: parsed.data.adminNotes,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
      paid_at: parsed.data.payoutStatus === "paid" ? new Date().toISOString() : null
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

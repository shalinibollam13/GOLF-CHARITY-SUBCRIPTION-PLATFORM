import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const user = await requireUser();
  const formData = await request.formData();
  const drawEntryId = String(formData.get("drawEntryId") ?? "");
  const file = formData.get("file");

  if (!drawEntryId || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing proof file or draw entry." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const filePath = `${user.id}/${drawEntryId}-${Date.now()}-${file.name}`;
  const fileBuffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from("winner-proofs").upload(filePath, fileBuffer, {
    contentType: file.type,
    upsert: false
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: publicData } = supabase.storage.from("winner-proofs").getPublicUrl(filePath);

  await supabase
    .from("winner_submissions")
    .update({
      proof_path: filePath,
      proof_public_url: publicData.publicUrl,
      verification_status: "pending"
    })
    .eq("draw_entry_id", drawEntryId);

  return NextResponse.json({ ok: true, url: publicData.publicUrl });
}

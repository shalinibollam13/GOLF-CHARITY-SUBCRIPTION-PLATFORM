import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/mailer";

export async function logAndSendNotification(params: {
  userId: string;
  email: string;
  type: "system_update" | "draw_result" | "winner_alert" | "subscription";
  subject: string;
  body: string;
}) {
  const supabase = createSupabaseAdminClient();

  await supabase.from("notification_logs").insert({
    user_id: params.userId,
    notification_type: params.type,
    subject: params.subject,
    body: params.body,
    sent_to: params.email,
    provider: process.env.SMTP_HOST ? "smtp" : "log-only",
    sent_at: new Date().toISOString()
  });

  await sendMail({
    to: params.email,
    subject: params.subject,
    html: `<div style="font-family: Georgia, serif; line-height: 1.6">${params.body}</div>`
  });
}

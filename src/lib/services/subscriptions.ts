import { addDays } from "date-fns";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAndSendNotification } from "@/lib/services/notifications";

const planDefaults = {
  monthly: {
    stripe_price_id: "mock_monthly",
    name: "Monthly Membership",
    amount_cents: 2900,
    discount_copy: "Flexible monthly access",
    prize_pool_percentage: 45
  },
  yearly: {
    stripe_price_id: "mock_yearly",
    name: "Yearly Membership",
    amount_cents: 29000,
    discount_copy: "Best value for committed players",
    prize_pool_percentage: 45
  }
} as const;

export async function activateMockSubscription(input: {
  userId: string;
  interval: "monthly" | "yearly";
  email: string;
  charityId: string;
  charityPercentage: number;
}) {
  const supabase = createSupabaseAdminClient();

  let { data: plan } = await supabase.from("subscription_plans").select("*").eq("interval", input.interval).maybeSingle();

  if (!plan) {
    const { data: createdPlan, error: planError } = await supabase
      .from("subscription_plans")
      .insert({
        interval: input.interval,
        ...planDefaults[input.interval]
      })
      .select("*")
      .single();

    if (planError || !createdPlan) {
      throw new Error("We couldn't prepare the selected plan. Please try again.");
    }

    plan = createdPlan;
  }

  await supabase
    .from("subscriptions")
    .update({
      status: "cancelled",
      cancel_at_period_end: true
    })
    .eq("user_id", input.userId)
    .eq("status", "active");

  const now = new Date();
  const periodEnd = addDays(now, input.interval === "yearly" ? 365 : 30);

  const { data: subscriptionRecord, error: subscriptionError } = await supabase
    .from("subscriptions")
    .insert({
      user_id: input.userId,
      plan_id: plan.id,
      status: "active",
      amount_cents: plan.amount_cents,
      current_period_start: now.toISOString(),
      current_period_end: periodEnd.toISOString(),
      cancel_at_period_end: false
    })
    .select("id")
    .single();

  if (subscriptionError || !subscriptionRecord) {
    throw new Error("We couldn't activate the subscription right now. Please try again.");
  }

  const charityAmount = Math.round(plan.amount_cents * (input.charityPercentage / 100));
  const prizeAmount = Math.round(plan.amount_cents * ((plan.prize_pool_percentage ?? 45) / 100));

  await supabase.from("subscription_transactions").insert({
    subscription_id: subscriptionRecord.id,
    amount_cents: plan.amount_cents,
    charity_amount_cents: charityAmount,
    prize_pool_amount_cents: prizeAmount
  });

  await logAndSendNotification({
    userId: input.userId,
    email: input.email,
    type: "subscription",
    subject: "Your membership is now active",
    body: `<p>You are now subscribed and ready to start playing.</p>`
  });

  return {
    message: "You are now subscribed and ready to start playing"
  };
}

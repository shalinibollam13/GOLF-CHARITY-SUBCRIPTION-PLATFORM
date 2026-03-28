import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getEnv } from "@/lib/env";
import { logAndSendNotification } from "@/lib/services/notifications";

type StripeSubscriptionWithPeriods = Stripe.Subscription & {
  current_period_start?: number;
  current_period_end?: number;
};

export async function POST(request: Request) {
  const stripe = getStripe();
  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, getEnv("STRIPE_WEBHOOK_SECRET"));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.user_id;
    const planInterval = session.metadata?.plan_interval;

    if (userId && planInterval) {
      const { data: plan } = await supabase.from("subscription_plans").select("*").eq("interval", planInterval).single();
      const charityPercentage = Number(session.metadata?.charity_percentage ?? 10);
      const amount = session.amount_total ?? plan?.amount_cents ?? 0;
      const charityAmount = Math.round(amount * (charityPercentage / 100));
      const prizeAmount = Math.round(amount * ((plan?.prize_pool_percentage ?? 45) / 100));

      const { data: subscriptionRecord } = await supabase
        .from("subscriptions")
        .insert({
          user_id: userId,
          plan_id: plan?.id,
          stripe_customer_id: String(session.customer),
          stripe_subscription_id: String(session.subscription),
          status: "active",
          amount_cents: amount,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + (planInterval === "yearly" ? 365 : 30) * 86400000).toISOString()
        })
        .select("id")
        .single();

      if (subscriptionRecord?.id) {
        await supabase.from("subscription_transactions").insert({
          subscription_id: subscriptionRecord.id,
          stripe_invoice_id: session.invoice ? String(session.invoice) : null,
          amount_cents: amount,
          charity_amount_cents: charityAmount,
          prize_pool_amount_cents: prizeAmount
        });
      }

      const { data: profile } = await supabase.from("profiles").select("email").eq("id", userId).single();
      if (profile?.email) {
        await logAndSendNotification({
          userId,
          email: profile.email,
          type: "subscription",
          subject: "Your golf charity subscription is active",
          body: `<p>Your ${planInterval} plan is active. You are now eligible for monthly draws and charity contributions.</p>`
        });
      }
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as StripeSubscriptionWithPeriods;
    const statusMap: Record<string, string> = {
      active: "active",
      canceled: "cancelled",
      past_due: "past_due",
      unpaid: "lapsed"
    };

    await supabase
      .from("subscriptions")
      .update({
        status: statusMap[subscription.status] ?? "inactive",
        current_period_start: subscription.current_period_start
          ? new Date(subscription.current_period_start * 1000).toISOString()
          : null,
        current_period_end: subscription.current_period_end
          ? new Date(subscription.current_period_end * 1000).toISOString()
          : null,
        cancel_at_period_end: subscription.cancel_at_period_end
      })
      .eq("stripe_subscription_id", subscription.id);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.donation_mode === "independent" && session.amount_total) {
      await supabase.from("independent_donations").insert({
        charity_id: session.metadata.charity_id,
        amount_cents: session.amount_total,
        stripe_payment_intent_id: String(session.payment_intent),
        donor_email: session.customer_details?.email ?? null,
        donor_name: session.customer_details?.name ?? null
      });
    }
  }

  return NextResponse.json({ received: true });
}

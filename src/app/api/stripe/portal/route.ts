import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { isMockBillingEnabled } from "@/lib/billing";

export async function POST() {
  if (isMockBillingEnabled()) {
    return NextResponse.json({
      message: "Mock subscriptions are active. Billing tools will be ready when Stripe is connected."
    });
  }

  const stripe = getStripe();
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (!subscription?.stripe_customer_id) {
    return NextResponse.json({ error: "No Stripe customer found." }, { status: 400 });
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripe_customer_id,
    return_url: `${getEnv("NEXT_PUBLIC_APP_URL")}/dashboard`
  });

  return NextResponse.json({ url: session.url });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getEnv } from "@/lib/env";
import { isMockBillingEnabled } from "@/lib/billing";
import { activateMockSubscription } from "@/lib/services/subscriptions";

const schema = z.object({
  interval: z.enum(["monthly", "yearly"])
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "We couldn't tell which plan you chose." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: plan } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("interval", parsed.data.interval)
      .maybeSingle();
    const { data: profile } = await supabase
      .from("profiles")
      .select("email, full_name, selected_charity_id, charity_percentage")
      .eq("id", user.id)
      .single();

    if (!profile?.selected_charity_id) {
      return NextResponse.json(
        { error: "Choose a cause first, then we’ll take you to checkout." },
        { status: 400 }
      );
    }

    if (!plan) {
      if (!isMockBillingEnabled()) {
        return NextResponse.json(
          { error: `The ${parsed.data.interval} plan is not set up yet. Add it in Supabase before continuing.` },
          { status: 400 }
        );
      }
    }

    if (isMockBillingEnabled()) {
      const result = await activateMockSubscription({
        userId: user.id,
        interval: parsed.data.interval,
        email: profile.email,
        charityId: profile.selected_charity_id,
        charityPercentage: Number(profile.charity_percentage)
      });

      return NextResponse.json(result);
    }

    const stripe = getStripe();

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
      customer_email: profile.email,
      success_url: `${getEnv("NEXT_PUBLIC_APP_URL")}/dashboard?checkout=success`,
      cancel_url: `${getEnv("NEXT_PUBLIC_APP_URL")}/dashboard?checkout=cancelled`,
      metadata: {
        user_id: user.id,
        plan_interval: parsed.data.interval,
        charity_id: profile.selected_charity_id,
        charity_percentage: String(profile.charity_percentage)
      }
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "We couldn't open checkout right now. Please try again in a moment."
      },
      { status: 500 }
    );
  }
}

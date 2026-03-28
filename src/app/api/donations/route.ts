import { NextResponse } from "next/server";
import { z } from "zod";
import { getStripe } from "@/lib/stripe";
import { getEnv } from "@/lib/env";

const schema = z.object({
  charityId: z.string().uuid(),
  amountCents: z.number().min(100)
});

export async function POST(request: Request) {
  const stripe = getStripe();
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid donation payload." }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: "Independent charity donation" },
          unit_amount: parsed.data.amountCents
        },
        quantity: 1
      }
    ],
    success_url: `${getEnv("NEXT_PUBLIC_APP_URL")}/charities?donation=success`,
    cancel_url: `${getEnv("NEXT_PUBLIC_APP_URL")}/charities?donation=cancelled`,
    metadata: {
      charity_id: parsed.data.charityId,
      donation_mode: "independent"
    }
  });

  return NextResponse.json({ url: session.url });
}

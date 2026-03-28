export function isMockBillingEnabled() {
  const value = process.env.MOCK_SUBSCRIPTIONS;
  if (value) {
    return value === "true";
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  return !stripeKey || stripeKey === "dummy";
}

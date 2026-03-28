# Golf Charity Subscription Platform

Full-stack Next.js application implementing the PRD for a charity-led golf subscription platform with score tracking, Stripe billing, monthly prize draws, winner verification, and an admin panel.

## PRD Summary

### Product
- Subscription-led golf experience with a monthly draw engine and charitable giving.
- Emotional, modern UI that avoids traditional golf aesthetics.

### Core user roles
- Public visitor: learn the concept, browse charities, understand draw mechanics, begin subscription.
- Subscriber: manage subscription, enter and edit scores, choose charity contribution, track participation and winnings, upload winner proof.
- Administrator: manage users, charities, subscriptions, draws, winners, payouts, and reports.

### Functional modules
- Authentication with Supabase Auth.
- Monthly and yearly Stripe subscriptions.
- Rolling 5-score Stableford tracker.
- Monthly draw simulation and publishing.
- Prize pool allocation with jackpot rollover.
- Charity directory plus independent donations.
- Winner proof upload and admin verification.
- Email logging/sending hooks for subscription and draw events.

## Assumptions

- Draw entries are derived from each active subscriber's latest five scores for the current month.
- Match count is order-independent against five unique draw numbers.
- Prize pool contribution is stored per successful subscription transaction and defaults to 45% of subscription value via plan configuration.
- The algorithmic draw prioritizes the least-frequent recorded scores first, then fills remaining numbers randomly.
- Stripe prices are created in Stripe and mapped into `subscription_plans`.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Fill Supabase, Stripe, app URL, and optional SMTP variables.
3. Install dependencies with `npm install`.
4. Run the SQL in [supabase/schema.sql](/c:/Users/Anany/Downloads/Assignment/supabase/schema.sql).
5. Create a public Supabase Storage bucket named `winner-proofs`.
6. Start the app with `npm run dev`.

## Deployment

See the deployment notes in the final handoff for Vercel + Supabase steps.

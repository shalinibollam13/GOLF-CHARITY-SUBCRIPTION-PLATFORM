export type Role = "subscriber" | "admin";
export type PlanInterval = "monthly" | "yearly";
export type SubscriptionStatus = "inactive" | "active" | "past_due" | "cancelled" | "lapsed";
export type DrawLogic = "random" | "algorithmic";
export type DrawStatus = "draft" | "simulated" | "published";
export type MatchTier = 3 | 4 | 5;
export type VerificationStatus = "pending" | "approved" | "rejected";
export type PayoutStatus = "pending" | "paid";

export interface Charity {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  upcoming_events: string[];
  categories: string[];
  featured: boolean;
}

export interface ScoreEntry {
  id: string;
  score: number;
  played_at: string;
  created_at: string;
}

export interface DashboardMetrics {
  subscriptionStatus: SubscriptionStatus;
  renewalDate: string | null;
  charityName: string | null;
  charityPercentage: number;
  drawsEntered: number;
  upcomingDrawMonth: string;
  totalWon: number;
  payoutStatus: PayoutStatus | null;
}

export type PlanId = 'monthly' | 'annual';

/** A subscription option shown on the paywall. */
export interface PaywallPlan {
  id: PlanId;
  title: string;
  /** Store-formatted price, e.g. "$59.99". */
  priceLabel: string;
  /** e.g. "per year". */
  periodLabel: string;
  /** Optional per-month equivalent, e.g. "$5.00 / month". */
  monthlyEquivalentLabel: string | null;
  /** Optional highlight, e.g. "Save 50%". */
  badge: string | null;
  freeTrialDays: number;
}

export type PurchaseOutcome = 'purchased' | 'cancelled';

import { env } from '@/lib/env';
import type { PaywallPlan, PlanId, PurchaseOutcome } from '@/types/purchases';

/**
 * Subscriptions. The real implementation wraps RevenueCat (`react-native-purchases`),
 * swapped in once EXPO_PUBLIC_REVENUECAT_KEY is set.
 */
export interface PurchasesService {
  readonly isMock: boolean;
  getPlans(): Promise<PaywallPlan[]>;
  purchase(planId: PlanId): Promise<PurchaseOutcome>;
  /** Resolves true when an active "pro" entitlement was restored. */
  restore(): Promise<boolean>;
}

const TRIAL_DAYS = 7;

export const MOCK_PLANS: PaywallPlan[] = [
  {
    id: 'annual',
    title: 'Yearly',
    priceLabel: '$59.99',
    periodLabel: 'per year',
    monthlyEquivalentLabel: '$5.00 / month',
    badge: 'Save 50%',
    freeTrialDays: TRIAL_DAYS,
  },
  {
    id: 'monthly',
    title: 'Monthly',
    priceLabel: '$9.99',
    periodLabel: 'per month',
    monthlyEquivalentLabel: null,
    badge: null,
    freeTrialDays: TRIAL_DAYS,
  },
];

const MOCK_LATENCY_MS = 700;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createMockPurchases(): PurchasesService {
  let entitled = false;
  return {
    isMock: true,
    async getPlans() {
      await wait(200);
      return MOCK_PLANS.map((plan) => ({ ...plan }));
    },
    async purchase() {
      await wait(MOCK_LATENCY_MS);
      entitled = true;
      return 'purchased';
    },
    async restore() {
      await wait(MOCK_LATENCY_MS);
      return entitled;
    },
  };
}

function createRevenueCatPurchases(): PurchasesService {
  const notReady = () => Promise.reject(new Error('RevenueCat is not set up yet'));
  return {
    isMock: false,
    getPlans: notReady,
    purchase: notReady,
    restore: notReady,
  };
}

export const purchases: PurchasesService =
  env.revenueCatKey === null ? createMockPurchases() : createRevenueCatPurchases();

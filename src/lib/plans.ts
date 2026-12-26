import type { PlusPlanId, Subscription } from './types';

export interface PlusPlanSpec {
  id: PlusPlanId;
  label: string;
  price: string;
  cadence: string;
  priceLabel: string;
  durationMs: number | null;
  badge?: string;
  note: string;
  developerOnly?: boolean;
}

const DAY_MS = 86_400_000;

export const PLUS_PLANS: PlusPlanSpec[] = [
  {
    id: 'weekly',
    label: 'Weekly',
    price: '$2.99',
    cadence: '/week',
    priceLabel: '$2.99/week',
    durationMs: 7 * DAY_MS,
    note: 'Expires in 7 days',
  },
  {
    id: 'monthly',
    label: 'Monthly',
    price: '$9.99',
    cadence: '/month',
    priceLabel: '$9.99/month',
    durationMs: 30 * DAY_MS,
    badge: 'Popular',
    note: 'Expires in 30 days',
  },
  {
    id: 'yearly',
    label: 'Yearly',
    price: '$99.00',
    cadence: '/year',
    priceLabel: '$99.00/year',
    durationMs: 365 * DAY_MS,
    badge: 'Save 17%',
    note: 'Expires in 365 days',
  },
  {
    id: 'lifetime',
    label: 'Lifetime',
    price: '$0.00',
    cadence: ' once',
    priceLabel: '$0.00 one-time',
    durationMs: null,
    badge: 'Developer only',
    note: 'Reserved for the developer',
    developerOnly: true,
  },
];

export const PLUS_PLAN_MAP: Record<PlusPlanId, PlusPlanSpec> = PLUS_PLANS.reduce(
  (acc, plan) => ({ ...acc, [plan.id]: plan }),
  {} as Record<PlusPlanId, PlusPlanSpec>,
);

export function createPlusSubscription(planId: PlusPlanId): Subscription {
  const plan = PLUS_PLAN_MAP[planId];
  const now = Date.now();
  return {
    isPlus: true,
    planId: plan.id,
    planName: 'CatGPT Plus',
    priceLabel: plan.priceLabel,
    since: now,
    expiresAt: plan.durationMs === null ? null : now + plan.durationMs,
  };
}

export function isSubscriptionExpired(sub: Subscription, now = Date.now()): boolean {
  if (!sub.isPlus) return false;
  if (sub.expiresAt === null || sub.expiresAt === undefined) return false;
  return now >= sub.expiresAt;
}

export function formatPlanExpiry(sub: Subscription): string {
  if (!sub.isPlus) return 'Free tier';
  if (sub.planId === 'lifetime' || sub.expiresAt === null) {
    return 'Never expires';
  }
  if (!sub.expiresAt) return 'Active';
  const remainingMs = Math.max(0, sub.expiresAt - Date.now());
  const days = Math.ceil(remainingMs / DAY_MS);
  const dateStr = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(sub.expiresAt));
  if (days <= 1) return `Expires within 1 day (${dateStr})`;
  return `Expires in ${days} days (${dateStr})`;
}

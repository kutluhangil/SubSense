// Detects when a subscribed service's list price goes up. The reference is the plan's price in the
// currency the user pays (a real regional list price), or USD when that market has none, so neither
// exchange rates nor a rise in another country ever look like a price change.
import type { Subscription, PriceChange, PriceRef } from '../types';
import { lookupPlan } from './pricing';

/** Current catalog list price for a subscription's service + plan. */
export function referencePrice(sub: Subscription): PriceRef | null {
  const plan = lookupPlan(sub.name, sub.plan);
  if (!plan) return null;
  const regional = plan.regional?.[sub.currency];
  return typeof regional === 'number'
    ? { plan: plan.name, currency: sub.currency, amount: regional }
    : { plan: plan.name, currency: 'USD', amount: plan.usd };
}

export interface PriceCheck {
  changes: PriceChange[];
  snapshot: Record<string, PriceRef>;
}

/**
 * Compare each active sub's list price to the previous snapshot. Reports increases only. Seeds
 * silently the first time a sub is seen, and again when its plan or currency is edited.
 */
export function detectPriceChanges(subs: Subscription[], prev: Record<string, PriceRef>): PriceCheck {
  const snapshot: Record<string, PriceRef> = {};
  const changes: PriceChange[] = [];
  for (const s of subs) {
    if (s.status === 'Inactive') continue;
    const ref = referencePrice(s);
    if (!ref) continue;
    snapshot[s.id] = ref;
    const before = prev[s.id];
    if (before && before.plan === ref.plan && before.currency === ref.currency && ref.amount > before.amount + 0.01) {
      changes.push({ id: s.id, name: s.name, currency: ref.currency, from: before.amount, to: ref.amount });
    }
  }
  return { changes, snapshot };
}

import { describe, it, expect } from 'vitest';
import { detectPriceChanges, referencePrice } from './priceWatch';
import type { Subscription } from '../types';

function sub(p: Partial<Subscription>): Subscription {
  return {
    id: 'n1', name: 'Netflix', plan: 'Premium 4K', price: 20, currency: 'USD',
    cycle: 'Monthly', nextDate: '2030-01-01', category: 'Entertainment', status: 'Active',
    ...p,
  };
}

describe('detectPriceChanges', () => {
  const s = sub({});
  const ref = referencePrice(s)!;

  it('resolves a catalog reference (USD) for a known service', () => {
    expect(ref.currency).toBe('USD');
    expect(ref.amount).toBeGreaterThan(0);
  });

  it('seeds silently on first sight — no prior snapshot, no alert', () => {
    const r = detectPriceChanges([s], {});
    expect(r.changes).toHaveLength(0);
    expect(r.snapshot[s.id]).toEqual(ref);
  });

  it('reports an increase when the reference rose above the snapshot', () => {
    const r = detectPriceChanges([s], { [s.id]: { ...ref, amount: ref.amount - 5 } });
    expect(r.changes).toHaveLength(1);
    expect(r.changes[0].from).toBeCloseTo(ref.amount - 5);
    expect(r.changes[0].to).toBeCloseTo(ref.amount);
  });

  it('watches the local list price when the market has one', () => {
    expect(referencePrice(sub({ currency: 'TRY' }))?.currency).toBe('TRY');
  });

  it('does not mistake an edited plan or currency for a price rise', () => {
    const prev = { [s.id]: { ...ref, amount: 1 } };
    expect(detectPriceChanges([sub({ plan: 'Standard' })], prev).changes).toHaveLength(0);
    expect(detectPriceChanges([sub({ currency: 'TRY' })], prev).changes).toHaveLength(0);
  });

  it('ignores an unchanged or lower reference (increases only)', () => {
    expect(detectPriceChanges([s], { [s.id]: ref }).changes).toHaveLength(0);
    expect(detectPriceChanges([s], { [s.id]: { ...ref, amount: ref.amount + 5 } }).changes).toHaveLength(0);
  });

  it('skips inactive subs and custom services with no catalog plan', () => {
    expect(Object.keys(detectPriceChanges([sub({ status: 'Inactive' })], {}).snapshot)).toHaveLength(0);
    const unknown = detectPriceChanges([sub({ id: 'g1', name: 'My Local Gym' })], {});
    expect(unknown.snapshot['g1']).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import type { RiskProfile } from '@/lib/assessment/types';
import { MemoryStore } from '@/lib/store/memory';

function profile(id: string): RiskProfile {
  return {
    assessmentId: id,
    frameworkVersion: '1.0.0',
    createdAt: new Date().toISOString(),
    platformName: null,
    overall: { level: 'low', policy: 'max', riskConcentration: 0, rationale: 'test' },
    categories: [],
    consistencyWarnings: [],
    analysis: { status: 'unavailable', reason: 'test' },
  };
}

describe('MemoryStore', () => {
  it('round-trips a profile', async () => {
    const store = new MemoryStore();
    await store.save(profile('asmt_1'));
    expect((await store.get('asmt_1'))?.assessmentId).toBe('asmt_1');
  });

  it('returns undefined for an unknown ID', async () => {
    const store = new MemoryStore();
    expect(await store.get('asmt_missing')).toBeUndefined();
  });

  it('expires entries past their TTL', async () => {
    const store = new MemoryStore(1);
    await store.save(profile('asmt_ttl'));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(await store.get('asmt_ttl')).toBeUndefined();
  });

  it('evicts the oldest entry rather than growing without bound', async () => {
    const store = new MemoryStore(60_000, 3);
    for (const id of ['a', 'b', 'c', 'd']) {
      await store.save(profile(id));
    }

    expect(await store.size()).toBe(3);
    expect(await store.get('a')).toBeUndefined();
    expect(await store.get('d')).toBeDefined();
  });
});

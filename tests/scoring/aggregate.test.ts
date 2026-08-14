import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS } from '@/lib/framework/types';
import { aggregate } from '@/lib/scoring/aggregate';
import type { CategoryScore, RiskLevel } from '@/lib/scoring/types';

function profileWith(levels: Partial<Record<string, RiskLevel>>): CategoryScore[] {
  return CATEGORY_IDS.map((categoryId) => ({
    categoryId,
    level: levels[categoryId] ?? 'low',
    triggeredRules: [],
  }));
}

describe('aggregation — max policy', () => {
  it('returns the highest single category level', () => {
    expect(aggregate(profileWith({ safeguards: 'medium' }), 'max').level).toBe('medium');
    expect(
      aggregate(profileWith({ safeguards: 'medium', monitoring: 'high' }), 'max').level,
    ).toBe('high');
  });

  it('does not let eight Low categories dilute one Critical', () => {
    const result = aggregate(profileWith({ vulnerable_populations: 'critical' }), 'max');
    expect(result.level).toBe('critical');
  });

  it('reports Low only when nothing fired anywhere', () => {
    expect(aggregate(profileWith({}), 'max').level).toBe('low');
  });

  it('counts how many categories are at High or above', () => {
    const result = aggregate(
      profileWith({
        safeguards: 'high',
        monitoring: 'critical',
        human_oversight: 'medium',
        user_base: 'high',
      }),
      'max',
    );
    expect(result.riskConcentration).toBe(3);
  });

  it('names the driving categories in its rationale', () => {
    const result = aggregate(profileWith({ human_oversight: 'high' }), 'max');
    expect(result.rationale).toContain('Human Oversight');
    expect(result.rationale).toContain('1 of 9');
  });
});

describe('aggregation — weighted policy', () => {
  it('averages across categories', () => {
    const result = aggregate(profileWith({ safeguards: 'medium' }), 'weighted');
    expect(result.policy).toBe('weighted');
    expect(result.rationale).toContain('weighted mean');
  });

  it('never averages a single Critical below High', () => {
    const result = aggregate(profileWith({ vulnerable_populations: 'critical' }), 'weighted');
    expect(result.level).toBe('high');
    expect(result.rationale).toContain('cannot be averaged below High');
  });

  it('escalates to Critical when two or more categories are Critical', () => {
    const result = aggregate(
      profileWith({ vulnerable_populations: 'critical', safeguards: 'critical' }),
      'weighted',
    );
    expect(result.level).toBe('critical');
  });

  it('floors two High categories at High rather than diluting them to Low', () => {
    // Without the floor, two High categories among seven Low ones produce a
    // mean below 0.75 and would be reported as Low.
    const result = aggregate(
      profileWith({ human_oversight: 'high', safeguards: 'high' }),
      'weighted',
    );
    expect(result.level).toBe('high');
  });

  it('floors a single High category at Medium', () => {
    const result = aggregate(profileWith({ safeguards: 'high' }), 'weighted');
    expect(result.level).toBe('medium');
  });

  it('agrees with max when everything is Low', () => {
    expect(aggregate(profileWith({}), 'weighted').level).toBe('low');
  });
});

describe('aggregation — policy comparison', () => {
  it('differs exactly where a single Critical sits among quiet categories', () => {
    const categories = profileWith({ vulnerable_populations: 'critical' });
    expect(aggregate(categories, 'max').level).toBe('critical');
    expect(aggregate(categories, 'weighted').level).toBe('high');
  });

  it('records which policy produced the result', () => {
    expect(aggregate(profileWith({}), 'max').policy).toBe('max');
    expect(aggregate(profileWith({}), 'weighted').policy).toBe('weighted');
  });
});

import { describe, expect, it } from 'vitest';
import { score } from '@/lib/scoring/score';
import { GOLDEN_FIXTURES } from '../fixtures';

describe('determinism', () => {
  it('produces byte-identical profiles across repeated runs', () => {
    for (const fixture of GOLDEN_FIXTURES) {
      const baseline = JSON.stringify(score(fixture.answers, 'max'));

      for (let i = 0; i < 100; i += 1) {
        expect(JSON.stringify(score(fixture.answers, 'max'))).toBe(baseline);
      }
    }
  });

  it('does not depend on the ordering of keys in the answer set', () => {
    for (const fixture of GOLDEN_FIXTURES) {
      const forward = score(fixture.answers, 'max');

      const reversed = Object.fromEntries(Object.entries(fixture.answers).reverse());
      const backward = score(reversed, 'max');

      expect(backward.overall.level).toBe(forward.overall.level);
      expect(backward.categories.map((c) => c.level)).toEqual(
        forward.categories.map((c) => c.level),
      );
    }
  });

  it('never mutates the answer set it is given', () => {
    const fixture = GOLDEN_FIXTURES[0]!;
    const snapshot = JSON.stringify(fixture.answers);
    score(fixture.answers, 'max');
    score(fixture.answers, 'weighted');
    expect(JSON.stringify(fixture.answers)).toBe(snapshot);
  });
});

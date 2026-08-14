import { describe, expect, it } from 'vitest';
import { validateAnswers } from '@/lib/framework/schema';
import { score } from '@/lib/scoring/score';
import { GOLDEN_FIXTURES } from '../fixtures';

/**
 * The four use cases from the PlatformGuard use case document, asserted end to
 * end. These are the tests that matter most: they are what makes the white
 * paper's claims checkable rather than aspirational.
 */
describe('golden fixtures — use case document', () => {
  for (const fixture of GOLDEN_FIXTURES) {
    describe(fixture.title, () => {
      it('is a valid, complete answer set', () => {
        const result = validateAnswers(fixture.answers);
        if (!result.ok) {
          throw new Error(
            `Fixture "${fixture.slug}" failed validation:\n` +
              result.issues.map((i) => `  ${i.questionId}: ${i.message}`).join('\n'),
          );
        }
        expect(result.ok).toBe(true);
      });

      it('reproduces every category flag stated in the document', () => {
        const profile = score(fixture.answers, 'max');

        for (const [categoryId, expectedLevel] of Object.entries(fixture.documentedFlags)) {
          const actual = profile.categories.find((c) => c.categoryId === categoryId);
          expect(actual, `category ${categoryId} missing from profile`).toBeDefined();
          expect(
            actual!.level,
            `${fixture.title}: ${categoryId} should be ${expectedLevel}`,
          ).toBe(expectedLevel);
        }
      });

      it('always returns all nine categories', () => {
        const profile = score(fixture.answers, 'max');
        expect(profile.categories).toHaveLength(9);
      });

      it('gives every non-low rating a traceable rule trail', () => {
        const profile = score(fixture.answers, 'max');

        for (const category of profile.categories) {
          if (category.level === 'low') continue;

          expect(
            category.triggeredRules.length,
            `${category.categoryId} is ${category.level} with no rules to explain it`,
          ).toBeGreaterThan(0);

          // The category level must equal the highest level among fired rules.
          const highest = category.triggeredRules.some((r) => r.level === 'critical')
            ? 'critical'
            : category.triggeredRules.some((r) => r.level === 'high')
              ? 'high'
              : category.triggeredRules.some((r) => r.level === 'medium')
                ? 'medium'
                : 'low';
          expect(category.level).toBe(highest);

          for (const rule of category.triggeredRules) {
            expect(rule.evidence.length).toBeGreaterThan(0);
            expect(rule.rationale.length).toBeGreaterThan(20);
          }
        }
      });

      it(`produces the expected overall level under each policy`, () => {
        expect(score(fixture.answers, 'max').overall.level).toBe(fixture.expectedOverall.max);
        expect(score(fixture.answers, 'weighted').overall.level).toBe(
          fixture.expectedOverall.weighted,
        );
      });
    });
  }
});

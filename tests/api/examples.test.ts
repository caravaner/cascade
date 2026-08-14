import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateAnswers } from '@/lib/framework/schema';
import { FRAMEWORK_VERSION } from '@/lib/framework/version';
import { score } from '@/lib/scoring/score';
import { GOLDEN_FIXTURES } from '../fixtures';

/**
 * The `examples/` directory holds ready-to-POST payloads for each use case.
 * These tests keep them honest: an example that has drifted from its fixture,
 * or that no longer validates, fails here rather than in someone's terminal
 * five minutes after they clone the repo.
 */
describe('example payloads', () => {
  for (const fixture of GOLDEN_FIXTURES) {
    describe(`${fixture.slug}.json`, () => {
      const raw = readFileSync(
        join(process.cwd(), 'examples', `${fixture.slug}.json`),
        'utf-8',
      );
      const payload = JSON.parse(raw) as {
        frameworkVersion: string;
        platformName: string;
        answers: Record<string, unknown>;
      };

      it('declares the current framework version', () => {
        expect(payload.frameworkVersion).toBe(FRAMEWORK_VERSION);
      });

      it('is a valid answer set', () => {
        const result = validateAnswers(payload.answers);
        if (!result.ok) {
          throw new Error(result.issues.map((i) => `${i.questionId}: ${i.message}`).join('\n'));
        }
        expect(result.ok).toBe(true);
      });

      it('matches its golden fixture exactly', () => {
        expect(payload.answers).toEqual(fixture.answers);
      });

      it('scores to the same profile as the fixture', () => {
        expect(score(payload.answers as never, 'max').overall.level).toBe(
          fixture.expectedOverall.max,
        );
      });
    });
  }
});

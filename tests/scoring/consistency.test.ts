import { describe, expect, it } from 'vitest';
import { CONSISTENCY_CHECKS, findInconsistencies } from '@/lib/scoring/consistency';
import { QUESTION_BY_ID } from '@/lib/framework/questions';
import { score } from '@/lib/scoring/score';
import { GOLDEN_FIXTURES } from '../fixtures';
import { BASELINE_ANSWERS } from '../fixtures/baseline';

describe('consistency checks', () => {
  it('only reference questions and option values that exist', () => {
    for (const check of CONSISTENCY_CHECKS) {
      for (const condition of check.when) {
        const question = QUESTION_BY_ID.get(condition.questionId);
        expect(question, `${check.id} references unknown question ${condition.questionId}`).toBeDefined();

        if (question?.options && condition.value !== undefined) {
          const known = new Set(question.options.map((o) => o.value));
          const referenced = Array.isArray(condition.value)
            ? condition.value.map(String)
            : [String(condition.value)];

          for (const value of referenced) {
            expect(known.has(value), `${check.id} references unknown option ${value}`).toBe(true);
          }
        }
      }
    }
  });

  it('finds nothing on a coherent answer set', () => {
    expect(findInconsistencies(BASELINE_ANSWERS)).toEqual([]);
    for (const fixture of GOLDEN_FIXTURES) {
      expect(
        findInconsistencies(fixture.answers),
        `${fixture.title} should be internally coherent`,
      ).toEqual([]);
    }
  });

  it('catches verified age alongside unknown minor presence', () => {
    const warnings = findInconsistencies({
      ...BASELINE_ANSWERS,
      'users.age_verification': 'verified',
      'users.includes_minors': 'unknown',
    });
    expect(warnings.map((w) => w.checkId)).toContain('CN-001');
  });

  it('catches session-only retention alongside training use', () => {
    const warnings = findInconsistencies({
      ...BASELINE_ANSWERS,
      'data.retention_period': 'session_only',
      'data.used_for_training': 'yes_with_consent',
    });
    expect(warnings.map((w) => w.checkId)).toContain('CN-003');
  });

  it('catches minors present with no vulnerable group identified', () => {
    const warnings = findInconsistencies({
      ...BASELINE_ANSWERS,
      'users.includes_minors': 'yes',
      'vuln.groups_present': ['none_identified'],
    });
    expect(warnings.map((w) => w.checkId)).toContain('CN-005');
  });

  it('reports contradictions without changing any score', () => {
    const contradictory = {
      ...BASELINE_ANSWERS,
      'oversight.review_coverage': 'none',
      'oversight.reviewer_authority': 'can_override',
    };

    expect(findInconsistencies(contradictory).length).toBeGreaterThan(0);

    // The warning is advisory. Scoring is unchanged by its presence — the
    // levels here come only from the rules those two answers trigger.
    const profile = score(contradictory, 'max');
    expect(profile.categories).toHaveLength(9);
    expect(profile.overall.rationale).not.toContain('contradiction');
  });

  it('names the questions a reviewer needs to revisit', () => {
    const warnings = findInconsistencies({
      ...BASELINE_ANSWERS,
      'users.includes_minors': 'yes',
      'vuln.groups_present': ['none_identified'],
    });

    const warning = warnings.find((w) => w.checkId === 'CN-005')!;
    expect(warning.questionIds).toContain('users.includes_minors');
    expect(warning.message.length).toBeGreaterThan(30);
  });
});

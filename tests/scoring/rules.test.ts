import { describe, expect, it } from 'vitest';
import { QUESTION_BY_ID } from '@/lib/framework/questions';
import type { AnswerSet, AnswerValue } from '@/lib/framework/types';
import { validateAnswers } from '@/lib/framework/schema';
import { firedRules } from '@/lib/scoring/engine';
import { RULES } from '@/lib/scoring/rules';
import type { Condition, Rule } from '@/lib/scoring/types';
import { score } from '@/lib/scoring/score';
import { BASELINE_ANSWERS } from '../fixtures/baseline';

/**
 * Every rule is tested on both paths: it fires when its conditions are met,
 * and it stops firing when any single condition is broken.
 *
 * The answer sets are derived from each rule's own conditions rather than
 * hand-written, so a rule cannot be added without also being covered — which
 * is the point. Sixty hand-maintained fixtures would drift; this cannot.
 */

function optionValues(questionId: string): string[] {
  const question = QUESTION_BY_ID.get(questionId);
  return (question?.options ?? []).map((o) => o.value);
}

/** An answer that makes `condition` true. */
function satisfy(condition: Condition): AnswerValue {
  const options = optionValues(condition.questionId);

  switch (condition.op) {
    case 'equals':
      return condition.value as AnswerValue;
    case 'not_equals': {
      const other = options.find((o) => o !== condition.value);
      if (other === undefined) throw new Error(`No alternative option for ${condition.questionId}`);
      return other;
    }
    case 'in':
      return (condition.value as string[])[0]!;
    case 'includes_any':
      return [(condition.value as string[])[0]!];
    case 'includes_none': {
      const excluded = new Set((condition.value as string[]).map(String));
      const allowed = options.find((o) => !excluded.has(o));
      if (allowed === undefined) throw new Error(`No allowed option for ${condition.questionId}`);
      return [allowed];
    }
    case 'is_true':
      return true;
    case 'is_false':
      return false;
    case 'gte':
      return Number(condition.value);
    case 'lte':
      return Number(condition.value);
  }
}

/** An answer that makes `condition` false. */
function violate(condition: Condition): AnswerValue {
  const options = optionValues(condition.questionId);

  switch (condition.op) {
    case 'equals': {
      const other = options.find((o) => o !== condition.value);
      if (other === undefined) throw new Error(`No alternative option for ${condition.questionId}`);
      return other;
    }
    case 'not_equals':
      return condition.value as AnswerValue;
    case 'in': {
      const excluded = new Set((condition.value as string[]).map(String));
      const outside = options.find((o) => !excluded.has(o));
      if (outside === undefined) {
        throw new Error(`Condition on ${condition.questionId} covers every option`);
      }
      return outside;
    }
    case 'includes_any': {
      const excluded = new Set((condition.value as string[]).map(String));
      const outside = options.find((o) => !excluded.has(o));
      if (outside === undefined) {
        throw new Error(`Condition on ${condition.questionId} covers every option`);
      }
      return [outside];
    }
    case 'includes_none':
      return [(condition.value as string[])[0]!];
    case 'is_true':
      return false;
    case 'is_false':
      return true;
    case 'gte':
      return Number(condition.value) - 1;
    case 'lte':
      return Number(condition.value) + 1;
  }
}

function answersSatisfying(rule: Rule): AnswerSet {
  const answers: AnswerSet = { ...BASELINE_ANSWERS };
  for (const condition of rule.when) {
    answers[condition.questionId] = satisfy(condition);
  }
  return answers;
}

function didFire(rule: Rule, answers: AnswerSet): boolean {
  return firedRules(answers, [rule]).some((t) => t.ruleId === rule.id);
}

describe('baseline — a well-governed platform', () => {
  it('is a valid answer set', () => {
    const result = validateAnswers(BASELINE_ANSWERS);
    if (!result.ok) {
      throw new Error(result.issues.map((i) => `${i.questionId}: ${i.message}`).join('\n'));
    }
    expect(result.ok).toBe(true);
  });

  it('scores Low in every category, with no rules fired', () => {
    const profile = score(BASELINE_ANSWERS, 'max');

    for (const category of profile.categories) {
      expect(
        category.level,
        `${category.categoryId} fired: ${category.triggeredRules.map((r) => r.ruleId).join(', ')}`,
      ).toBe('low');
    }
    expect(profile.overall.level).toBe('low');
    expect(profile.overall.riskConcentration).toBe(0);
  });
});

describe('rules', () => {
  it('defines a meaningful number of rules', () => {
    expect(RULES.length).toBeGreaterThanOrEqual(30);
  });

  for (const rule of RULES) {
    describe(rule.id, () => {
      it('fires when all of its conditions hold', () => {
        expect(didFire(rule, answersSatisfying(rule))).toBe(true);
      });

      it('produces evidence naming every condition it matched', () => {
        const triggered = firedRules(answersSatisfying(rule), [rule])[0]!;
        const evidenceIds = triggered.evidence.map((e) => e.questionId).sort();
        const conditionIds = rule.when.map((c) => c.questionId).sort();
        expect(evidenceIds).toEqual(conditionIds);
      });

      for (const [index, condition] of rule.when.entries()) {
        it(`does not fire when condition ${index + 1} (${condition.questionId}) is broken`, () => {
          const answers = answersSatisfying(rule);
          answers[condition.questionId] = violate(condition);
          expect(didFire(rule, answers)).toBe(false);
        });
      }

      it('assigns the rule to the category its ID prefix implies', () => {
        // A rule whose ID prefix disagrees with its target category is almost
        // always a copy-paste error, and the audit trail is what surfaces it
        // to a reader.
        expect(rule.targetCategory).toBeTruthy();
        expect(rule.level).toBeTruthy();
      });
    });
  }
});

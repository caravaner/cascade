import type { AnswerSet, AnswerValue } from '@/lib/framework/types';
import type { Condition } from './types';

/**
 * Condition evaluation.
 *
 * An unanswered question never satisfies a condition. Optional questions are
 * therefore safe to leave blank, and every question a rule depends on is
 * marked `required` in the questionnaire (asserted by the integrity check), so
 * a missing answer means a malformed request, not a silently skipped rule.
 */

function asArray(value: AnswerValue): string[] {
  if (Array.isArray(value)) return value;
  return [String(value)];
}

function asNumber(value: AnswerValue): number | undefined {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  return undefined;
}

export function evaluateCondition(condition: Condition, answers: AnswerSet): boolean {
  const answer = answers[condition.questionId];
  if (answer === undefined) return false;

  switch (condition.op) {
    case 'equals':
      return answer === condition.value;

    case 'not_equals':
      return answer !== condition.value;

    case 'in': {
      const candidates = condition.value;
      if (!Array.isArray(candidates)) return false;
      return candidates.includes(String(answer));
    }

    case 'includes_any': {
      const wanted = condition.value;
      if (!Array.isArray(wanted)) return false;
      const actual = asArray(answer);
      return wanted.some((w) => actual.includes(String(w)));
    }

    case 'includes_none': {
      const unwanted = condition.value;
      if (!Array.isArray(unwanted)) return false;
      const actual = asArray(answer);
      return !unwanted.some((w) => actual.includes(String(w)));
    }

    case 'gte': {
      const left = asNumber(answer);
      const right = condition.value === undefined ? undefined : asNumber(condition.value);
      if (left === undefined || right === undefined) return false;
      return left >= right;
    }

    case 'lte': {
      const left = asNumber(answer);
      const right = condition.value === undefined ? undefined : asNumber(condition.value);
      if (left === undefined || right === undefined) return false;
      return left <= right;
    }

    case 'is_true':
      return answer === true;

    case 'is_false':
      return answer === false;
  }
}

/** A rule fires only when every one of its conditions holds. */
export function evaluateAll(conditions: Condition[], answers: AnswerSet): boolean {
  return conditions.every((c) => evaluateCondition(c, answers));
}

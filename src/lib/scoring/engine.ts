import { CATEGORY_IDS, type AnswerSet, type CategoryId } from '@/lib/framework/types';
import { evaluateAll, evaluateCondition } from './conditions';
import { RULES } from './rules';
import {
  maxLevel,
  type CategoryScore,
  type Rule,
  type RuleEvidence,
  type TriggeredRule,
} from './types';

/**
 * The rule engine.
 *
 * Pure and synchronous: same answers in, byte-identical scores out, every
 * time. This is what makes the assessment auditable — a rating can always be
 * traced back to the specific rules that produced it and the specific answers
 * that satisfied them.
 */

function collectEvidence(rule: Rule, answers: AnswerSet): RuleEvidence[] {
  return rule.when
    .filter((condition) => evaluateCondition(condition, answers))
    .map((condition) => ({
      questionId: condition.questionId,
      // Non-null: the condition evaluated true, which requires an answer.
      answer: answers[condition.questionId]!,
    }));
}

/** Every rule that fires for this answer set, in declaration order. */
export function firedRules(answers: AnswerSet, rules: Rule[] = RULES): TriggeredRule[] {
  return rules
    .filter((rule) => evaluateAll(rule.when, answers))
    .map((rule) => ({
      ruleId: rule.id,
      level: rule.level,
      rationale: rule.rationale,
      evidence: collectEvidence(rule, answers),
    }));
}

/**
 * Scores all nine categories.
 *
 * A category's level is the highest level among the rules that fired against
 * it, and `low` when none fired. Every category is always present in the
 * result, including the quiet ones — a profile that only listed problems would
 * not tell you what had been checked.
 */
export function scoreCategories(answers: AnswerSet, rules: Rule[] = RULES): CategoryScore[] {
  const triggered = firedRules(answers, rules);
  const byCategory = new Map<CategoryId, TriggeredRule[]>();

  for (const rule of rules) {
    const hit = triggered.find((t) => t.ruleId === rule.id);
    if (!hit) continue;
    const existing = byCategory.get(rule.targetCategory) ?? [];
    existing.push(hit);
    byCategory.set(rule.targetCategory, existing);
  }

  return CATEGORY_IDS.map((categoryId) => {
    const hits = byCategory.get(categoryId) ?? [];
    const level = hits.reduce<CategoryScore['level']>(
      (acc, hit) => maxLevel(acc, hit.level),
      'low',
    );
    return { categoryId, level, triggeredRules: hits };
  });
}

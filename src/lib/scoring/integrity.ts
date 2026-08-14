import { QUESTION_BY_ID, QUESTIONS } from '@/lib/framework/questions';
import { CATEGORY_BY_ID } from '@/lib/framework/categories';
import { RULES } from './rules';
import type { Condition, Operator } from './types';

/**
 * Referential integrity between rules and questions.
 *
 * Rules address questions and option values by string. Rename a question or an
 * option and the rule silently stops firing: no error, a perfectly valid
 * HTTP 200, and *less* risk reported than is actually present. Under-reporting
 * is the worst direction to fail in for a safety tool, so this is checked
 * mechanically rather than trusted to review.
 */

export interface RuleIntegrityProblem {
  ruleId: string;
  kind:
    | 'unknown_question'
    | 'unknown_option_value'
    | 'unknown_category'
    | 'duplicate_rule_id'
    | 'operator_type_mismatch'
    | 'optional_question_referenced'
    | 'empty_conditions';
  detail: string;
}

const ARRAY_VALUE_OPS: Operator[] = ['in', 'includes_any', 'includes_none'];
const NO_VALUE_OPS: Operator[] = ['is_true', 'is_false'];

function checkOperatorFitsQuestion(
  ruleId: string,
  condition: Condition,
  problems: RuleIntegrityProblem[],
): void {
  const question = QUESTION_BY_ID.get(condition.questionId);
  if (!question) return;

  const { op } = condition;

  if (NO_VALUE_OPS.includes(op) && question.type !== 'boolean') {
    problems.push({
      ruleId,
      kind: 'operator_type_mismatch',
      detail: `Operator "${op}" requires a boolean question, but "${question.id}" is ${question.type}`,
    });
  }

  if ((op === 'gte' || op === 'lte') && question.type !== 'number') {
    problems.push({
      ruleId,
      kind: 'operator_type_mismatch',
      detail: `Operator "${op}" requires a number question, but "${question.id}" is ${question.type}`,
    });
  }

  if ((op === 'includes_any' || op === 'includes_none') && question.type !== 'multi_select') {
    problems.push({
      ruleId,
      kind: 'operator_type_mismatch',
      detail: `Operator "${op}" requires a multi_select question, but "${question.id}" is ${question.type}`,
    });
  }

  if (ARRAY_VALUE_OPS.includes(op) && !Array.isArray(condition.value)) {
    problems.push({
      ruleId,
      kind: 'operator_type_mismatch',
      detail: `Operator "${op}" on "${question.id}" requires an array value`,
    });
  }
}

function checkOptionValues(
  ruleId: string,
  condition: Condition,
  problems: RuleIntegrityProblem[],
): void {
  const question = QUESTION_BY_ID.get(condition.questionId);
  if (!question) return;
  if (question.type !== 'single_select' && question.type !== 'multi_select') return;

  const known = new Set((question.options ?? []).map((o) => o.value));
  const referenced = Array.isArray(condition.value)
    ? condition.value.map(String)
    : condition.value === undefined
      ? []
      : [String(condition.value)];

  for (const value of referenced) {
    if (!known.has(value)) {
      problems.push({
        ruleId,
        kind: 'unknown_option_value',
        detail: `Rule references option "${value}" on "${question.id}", which is not a valid option`,
      });
    }
  }
}

export function checkRuleIntegrity(): RuleIntegrityProblem[] {
  const problems: RuleIntegrityProblem[] = [];
  const seenIds = new Set<string>();

  for (const rule of RULES) {
    if (seenIds.has(rule.id)) {
      problems.push({
        ruleId: rule.id,
        kind: 'duplicate_rule_id',
        detail: `Rule ID "${rule.id}" is defined more than once`,
      });
    }
    seenIds.add(rule.id);

    if (!CATEGORY_BY_ID.has(rule.targetCategory)) {
      problems.push({
        ruleId: rule.id,
        kind: 'unknown_category',
        detail: `Rule targets unknown category "${rule.targetCategory}"`,
      });
    }

    if (rule.when.length === 0) {
      problems.push({
        ruleId: rule.id,
        kind: 'empty_conditions',
        detail: 'Rule has no conditions and would fire on every assessment',
      });
    }

    for (const condition of rule.when) {
      const question = QUESTION_BY_ID.get(condition.questionId);

      if (!question) {
        problems.push({
          ruleId: rule.id,
          kind: 'unknown_question',
          detail: `Rule references question "${condition.questionId}", which does not exist`,
        });
        continue;
      }

      // A rule that depends on an optional question can be skipped by leaving
      // that question blank — an opt-out from being scored.
      if (!question.required) {
        problems.push({
          ruleId: rule.id,
          kind: 'optional_question_referenced',
          detail: `Rule depends on "${question.id}", which is optional. Rule-bearing questions must be required.`,
        });
      }

      checkOperatorFitsQuestion(rule.id, condition, problems);
      checkOptionValues(rule.id, condition, problems);
    }
  }

  return problems;
}

/**
 * Questions that no rule reads and that are not marked `contextOnly`.
 *
 * This is the mechanical enforcement of "no decorative questions": every
 * question either feeds a rule or is explicitly declared as context for the
 * analysis layer. Asking for information nobody uses wastes the respondent's
 * attention and inflates the apparent rigour of the framework.
 */
export function unreferencedQuestions(): string[] {
  const referenced = new Set<string>();
  for (const rule of RULES) {
    for (const condition of rule.when) {
      referenced.add(condition.questionId);
    }
  }

  return QUESTIONS.filter((q) => !q.contextOnly && !referenced.has(q.id)).map((q) => q.id);
}

/** Throws if any rule references something that does not exist. Called at boot. */
export function assertRuleIntegrity(): void {
  const problems = checkRuleIntegrity();
  if (problems.length > 0) {
    const lines = problems.map((p) => `  - [${p.kind}] ${p.ruleId}: ${p.detail}`).join('\n');
    throw new Error(`PlatformGuard rule integrity check failed:\n${lines}`);
  }
}

import { CATEGORY_BY_ID } from './categories';
import { QUESTION_BY_ID, QUESTIONS } from './questions';
import { CATEGORY_IDS } from './types';

/**
 * Framework integrity checks.
 *
 * Rules reference questions and option values by string. Nothing in the type
 * system stops a question from being renamed out from under a rule, and the
 * failure is silent in the worst possible direction: the rule stops firing,
 * the assessment still returns 200, and risk is *under*-reported.
 *
 * These checks close that gap. They run as a test and again at server boot, so
 * a broken rule set fails loudly rather than scoring quietly against nothing.
 *
 * The rule-facing checks live in `@/lib/scoring/integrity` to keep this module
 * free of a dependency on the scoring layer; this file validates the
 * questionnaire on its own terms.
 */

export interface IntegrityProblem {
  kind:
    | 'duplicate_question_id'
    | 'unknown_category'
    | 'select_without_options'
    | 'duplicate_option_value'
    | 'options_on_non_select'
    | 'empty_category';
  detail: string;
}

export function checkFrameworkIntegrity(): IntegrityProblem[] {
  const problems: IntegrityProblem[] = [];
  const seen = new Set<string>();

  for (const question of QUESTIONS) {
    if (seen.has(question.id)) {
      problems.push({
        kind: 'duplicate_question_id',
        detail: `Question ID "${question.id}" is defined more than once`,
      });
    }
    seen.add(question.id);

    if (!CATEGORY_BY_ID.has(question.categoryId)) {
      problems.push({
        kind: 'unknown_category',
        detail: `Question "${question.id}" belongs to unknown category "${question.categoryId}"`,
      });
    }

    const isSelect = question.type === 'single_select' || question.type === 'multi_select';

    if (isSelect) {
      const options = question.options ?? [];
      if (options.length === 0) {
        problems.push({
          kind: 'select_without_options',
          detail: `Question "${question.id}" is a ${question.type} with no options`,
        });
      }

      const optionValues = new Set<string>();
      for (const option of options) {
        if (optionValues.has(option.value)) {
          problems.push({
            kind: 'duplicate_option_value',
            detail: `Question "${question.id}" has duplicate option value "${option.value}"`,
          });
        }
        optionValues.add(option.value);
      }
    } else if (question.options !== undefined) {
      problems.push({
        kind: 'options_on_non_select',
        detail: `Question "${question.id}" is type ${question.type} but declares options`,
      });
    }
  }

  for (const categoryId of CATEGORY_IDS) {
    if (!QUESTIONS.some((q) => q.categoryId === categoryId)) {
      problems.push({
        kind: 'empty_category',
        detail: `Category "${categoryId}" has no questions`,
      });
    }
  }

  return problems;
}

/** Throws if the questionnaire is internally inconsistent. Called at boot. */
export function assertFrameworkIntegrity(): void {
  const problems = checkFrameworkIntegrity();
  if (problems.length > 0) {
    const lines = problems.map((p) => `  - [${p.kind}] ${p.detail}`).join('\n');
    throw new Error(`PlatformGuard framework integrity check failed:\n${lines}`);
  }
}

export function questionExists(id: string): boolean {
  return QUESTION_BY_ID.has(id);
}

export function optionValueExists(questionId: string, value: string): boolean {
  const question = QUESTION_BY_ID.get(questionId);
  if (!question) return false;
  if (question.type === 'boolean') return value === 'true' || value === 'false';
  return (question.options ?? []).some((o) => o.value === value);
}

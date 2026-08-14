import { z } from 'zod';
import { QUESTIONS } from './questions';
import type { AnswerSet, Question } from './types';

/**
 * Answer validation, derived from the question definitions.
 *
 * The schema is *generated* from the questions rather than declared alongside
 * them. That is what makes the framework integrity check possible: there is
 * one source of truth, so a renamed option value cannot leave validation and
 * scoring disagreeing with each other.
 */

function schemaForQuestion(question: Question): z.ZodTypeAny {
  switch (question.type) {
    case 'single_select': {
      const values = (question.options ?? []).map((o) => o.value);
      if (values.length === 0) {
        throw new Error(`Question ${question.id} is a select with no options`);
      }
      return z.enum(values as [string, ...string[]]);
    }
    case 'multi_select': {
      const values = (question.options ?? []).map((o) => o.value);
      if (values.length === 0) {
        throw new Error(`Question ${question.id} is a select with no options`);
      }
      return z
        .array(z.enum(values as [string, ...string[]]))
        .min(1, 'Select at least one option');
    }
    case 'boolean':
      return z.boolean();
    case 'number':
      return z.number().finite();
    case 'text':
      return z.string().max(question.maxLength ?? 2000);
  }
}

function buildAnswersSchema(): z.ZodType<AnswerSet> {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const question of QUESTIONS) {
    const base = schemaForQuestion(question);
    shape[question.id] = question.required ? base : base.optional();
  }

  // `strict` rejects answers to questions that do not exist. A payload
  // carrying an unknown question ID is more likely a stale client than a
  // harmless extra, and silently dropping it would hide the mismatch.
  return z.object(shape).strict() as unknown as z.ZodType<AnswerSet>;
}

export const answersSchema = buildAnswersSchema();

export interface AnswerValidationIssue {
  questionId: string;
  message: string;
}

export type AnswerValidationResult =
  | { ok: true; answers: AnswerSet }
  | { ok: false; issues: AnswerValidationIssue[] };

export function validateAnswers(input: unknown): AnswerValidationResult {
  const result = answersSchema.safeParse(input);

  if (result.success) {
    return { ok: true, answers: result.data };
  }

  const issues: AnswerValidationIssue[] = result.error.issues.map((issue) => ({
    questionId: issue.path.join('.') || '(root)',
    message: issue.message,
  }));

  return { ok: false, issues };
}

import { CATEGORIES } from './categories';
import { QUESTIONS, QUESTION_BY_ID } from './questions';
import type { CategoryId, Question, Questionnaire } from './types';
import { FRAMEWORK_VERSION } from './version';

/**
 * The versioned questionnaire, as served by `GET /api/questionnaire`.
 *
 * This is the single public description of the framework. The UI renders from
 * this payload and holds no question definitions of its own, so adding or
 * changing a question never requires a frontend change.
 */
export const QUESTIONNAIRE: Questionnaire = {
  frameworkVersion: FRAMEWORK_VERSION,
  categories: CATEGORIES,
  questions: QUESTIONS,
};

export function getQuestion(id: string): Question | undefined {
  return QUESTION_BY_ID.get(id);
}

export function questionsForCategory(categoryId: CategoryId): Question[] {
  return QUESTIONS.filter((q) => q.categoryId === categoryId);
}

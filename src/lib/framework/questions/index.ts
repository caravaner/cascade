import type { Question } from '../types';
import { AI_SYSTEM_PROFILE_QUESTIONS } from './ai-system-profile';
import { USER_BASE_QUESTIONS } from './user-base';
import { DATA_HANDLING_QUESTIONS } from './data-handling';
import { DEPLOYMENT_CONTEXT_QUESTIONS } from './deployment-context';
import { POTENTIAL_HARMS_QUESTIONS } from './potential-harms';
import { VULNERABLE_POPULATIONS_QUESTIONS } from './vulnerable-populations';
import { HUMAN_OVERSIGHT_QUESTIONS } from './human-oversight';
import { SAFEGUARDS_QUESTIONS } from './safeguards';
import { MONITORING_QUESTIONS } from './monitoring';

/**
 * The full question set, in category order.
 *
 * Order is fixed rather than randomised. Question order changes how people
 * answer — asking about safeguards before asking about minors primes
 * justification — so a stable order is what keeps assessments comparable to
 * each other.
 */
export const QUESTIONS: Question[] = [
  ...AI_SYSTEM_PROFILE_QUESTIONS,
  ...USER_BASE_QUESTIONS,
  ...DATA_HANDLING_QUESTIONS,
  ...DEPLOYMENT_CONTEXT_QUESTIONS,
  ...POTENTIAL_HARMS_QUESTIONS,
  ...VULNERABLE_POPULATIONS_QUESTIONS,
  ...HUMAN_OVERSIGHT_QUESTIONS,
  ...SAFEGUARDS_QUESTIONS,
  ...MONITORING_QUESTIONS,
];

export const QUESTION_BY_ID: ReadonlyMap<string, Question> = new Map(
  QUESTIONS.map((q) => [q.id, q]),
);

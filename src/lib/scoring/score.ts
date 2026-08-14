import type { AnswerSet } from '@/lib/framework/types';
import { FRAMEWORK_VERSION } from '@/lib/framework/version';
import { aggregate } from './aggregate';
import { scoreCategories } from './engine';
import type { AggregationPolicy, DeterministicProfile } from './types';

/**
 * The scoring entry point: answers in, deterministic profile out.
 *
 * Nothing downstream of here may change a level. The AI layer receives this
 * profile and writes prose about it; it never rescores.
 */
export function score(answers: AnswerSet, policy: AggregationPolicy): DeterministicProfile {
  const categories = scoreCategories(answers);
  return {
    frameworkVersion: FRAMEWORK_VERSION,
    overall: aggregate(categories, policy),
    categories,
  };
}

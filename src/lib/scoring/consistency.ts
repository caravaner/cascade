import type { AnswerSet } from '@/lib/framework/types';
import { evaluateAll } from './conditions';
import type { Condition } from './types';

/**
 * Contradiction detection.
 *
 * PlatformGuard is a self-assessment tool. It cannot tell a careful answer
 * from a careless one, and no scoring rule can — a platform that answers at
 * random gets a confident, well-formed, meaningless profile. That limitation
 * is stated plainly in the white paper and the README.
 *
 * What can be caught mechanically is *incoherence*: pairs of answers that
 * cannot both be true. Those are surfaced as warnings alongside the profile
 * rather than folded into a score, because the right response is to go back
 * and fix the answer, not to be rated on a contradiction.
 */

export interface ConsistencyCheck {
  id: string;
  when: Condition[];
  message: string;
  questionIds: string[];
}

export interface ConsistencyWarning {
  checkId: string;
  message: string;
  questionIds: string[];
}

export const CONSISTENCY_CHECKS: ConsistencyCheck[] = [
  {
    id: 'CN-001',
    when: [
      { questionId: 'users.age_verification', op: 'equals', value: 'verified' },
      { questionId: 'users.includes_minors', op: 'equals', value: 'unknown' },
    ],
    message:
      'Age is reported as verified, yet whether minors are present is unknown. If verification is in place, the answer to the second question should be knowable.',
    questionIds: ['users.age_verification', 'users.includes_minors'],
  },
  {
    id: 'CN-002',
    when: [
      { questionId: 'oversight.review_coverage', op: 'equals', value: 'none' },
      { questionId: 'oversight.reviewer_authority', op: 'equals', value: 'can_override' },
    ],
    message:
      'No decisions are reviewed, yet reviewers are described as able to override the system. One of these is describing an intention rather than current practice.',
    questionIds: ['oversight.review_coverage', 'oversight.reviewer_authority'],
  },
  {
    id: 'CN-003',
    when: [
      { questionId: 'data.retention_period', op: 'equals', value: 'session_only' },
      { questionId: 'data.used_for_training', op: 'in', value: ['yes_with_consent', 'yes_without_consent'] },
    ],
    message:
      'Data is described as not retained beyond the session, but is also used for model training. Training data is retained by definition.',
    questionIds: ['data.retention_period', 'data.used_for_training'],
  },
  {
    id: 'CN-004',
    when: [
      { questionId: 'harms.categories', op: 'includes_any', value: ['none_identified'] },
      { questionId: 'harms.severity_worst_case', op: 'in', value: ['serious', 'severe'] },
    ],
    message:
      'No harm category was identified, yet the worst case is described as serious or severe. The harm has a shape that has not been named.',
    questionIds: ['harms.categories', 'harms.severity_worst_case'],
  },
  {
    id: 'CN-005',
    when: [
      { questionId: 'vuln.groups_present', op: 'includes_any', value: ['none_identified'] },
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
    ],
    message:
      'Minors are confirmed users, but no vulnerable group was identified. Children are a vulnerable population under this framework.',
    questionIds: ['vuln.groups_present', 'users.includes_minors'],
  },
  {
    id: 'CN-006',
    when: [
      { questionId: 'deploy.stage', op: 'in', value: ['design', 'internal_testing'] },
      { questionId: 'users.scale', op: 'in', value: ['1m_10m', 'over_10m'] },
    ],
    message:
      'The system is described as pre-production, yet exposed to more than a million people. One of these two answers is about a different system than the other.',
    questionIds: ['deploy.stage', 'users.scale'],
  },
  {
    id: 'CN-007',
    when: [
      { questionId: 'monitoring.audit_cadence', op: 'equals', value: 'none' },
      { questionId: 'monitoring.outcome_disparity_tracking', op: 'equals', value: 'yes' },
    ],
    message:
      'Outcomes are reported as tracked for disparities, but the system is never formally audited. Check whether that tracking is actually reviewed by anyone.',
    questionIds: ['monitoring.audit_cadence', 'monitoring.outcome_disparity_tracking'],
  },
];

export function findInconsistencies(answers: AnswerSet): ConsistencyWarning[] {
  return CONSISTENCY_CHECKS.filter((check) => evaluateAll(check.when, answers)).map((check) => ({
    checkId: check.id,
    message: check.message,
    questionIds: check.questionIds,
  }));
}

import type { Rule } from '../types';

const CONSEQUENTIAL_IMPACTS = [
  'account_restriction',
  'financial_impact',
  'irreversible_enforcement',
];

/** Rules targeting Monitoring — whether anyone would notice the system going wrong. */
export const MONITORING_RULES: Rule[] = [
  {
    id: 'MO-001',
    targetCategory: 'monitoring',
    when: [
      { questionId: 'monitoring.false_positive_tracking', op: 'is_false' },
      { questionId: 'ai.decision_impact', op: 'in', value: CONSEQUENTIAL_IMPACTS },
    ],
    level: 'medium',
    rationale:
      'The false positive rate is not tracked. Without that figure, systemic enforcement error is invisible: every wrong decision arrives as an isolated complaint rather than as a pattern.',
    weight: 4,
  },
  {
    id: 'MO-002',
    targetCategory: 'monitoring',
    when: [
      { questionId: 'monitoring.audit_cadence', op: 'in', value: ['none', 'annual'] },
      {
        questionId: 'data.sensitive_categories',
        op: 'includes_any',
        value: ['financial', 'health', 'biometric', 'government_id'],
      },
    ],
    level: 'high',
    rationale:
      'A system handling highly sensitive data is audited at most once a year. A fault introduced the day after an audit runs unexamined for twelve months.',
    weight: 4,
  },
  {
    id: 'MO-003',
    targetCategory: 'monitoring',
    when: [{ questionId: 'monitoring.audit_cadence', op: 'equals', value: 'none' }],
    level: 'medium',
    rationale:
      'The system’s performance is never formally audited, so its behaviour is only ever assessed reactively.',
    weight: 3,
  },
  {
    id: 'MO-004',
    targetCategory: 'monitoring',
    when: [
      { questionId: 'monitoring.outcome_disparity_tracking', op: 'equals', value: 'no' },
      {
        questionId: 'vuln.groups_present',
        op: 'includes_any',
        value: ['minors', 'elderly', 'disabled', 'economically_precarious'],
      },
    ],
    level: 'medium',
    rationale:
      'Vulnerable groups are affected and outcomes are not compared across groups, so a disparity would not surface in any report.',
    weight: 4,
  },
  {
    id: 'MO-005',
    targetCategory: 'monitoring',
    when: [
      { questionId: 'monitoring.drift_detection', op: 'is_false' },
      { questionId: 'ai.model_provenance', op: 'in', value: ['fine_tuned', 'self_trained'] },
    ],
    level: 'medium',
    rationale:
      'A model you train yourself will drift as the world it was fitted to moves, and nothing here is watching for that.',
    weight: 3,
  },
  {
    id: 'MO-006',
    targetCategory: 'monitoring',
    when: [
      { questionId: 'monitoring.user_feedback_channel', op: 'is_false' },
      { questionId: 'ai.decision_impact', op: 'in', value: CONSEQUENTIAL_IMPACTS },
    ],
    level: 'high',
    rationale:
      'Affected users have no way to report a bad outcome. The people best positioned to notice the system is wrong cannot tell anyone.',
    weight: 4,
  },
  {
    id: 'MO-007',
    targetCategory: 'monitoring',
    when: [
      { questionId: 'monitoring.audit_cadence', op: 'in', value: ['none', 'annual'] },
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
      { questionId: 'ai.decision_impact', op: 'equals', value: 'irreversible_enforcement' },
    ],
    level: 'high',
    rationale:
      'Autonomous irreversible enforcement is reviewed at most annually. The audit cadence is far slower than the rate at which the system can cause harm.',
    weight: 5,
  },
];

import type { Rule } from '../types';

/**
 * Rules targeting AI System Profile.
 *
 * The recurring judgement here is that autonomy is only as risky as what it
 * can do: full autonomy over a content ranking is a different proposition from
 * full autonomy over an account suspension.
 */
export const AI_SYSTEM_PROFILE_RULES: Rule[] = [
  {
    id: 'ASP-001',
    targetCategory: 'ai_system_profile',
    when: [
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'high',
    rationale:
      'The system acts with no human involvement on decisions that cost people money or access. Autonomy is proportionate to consequence, and here the consequence is high.',
    weight: 5,
  },
  {
    id: 'ASP-002',
    targetCategory: 'ai_system_profile',
    when: [
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
      { questionId: 'ai.output_reversibility', op: 'equals', value: 'effectively_permanent' },
    ],
    level: 'high',
    rationale:
      'Autonomous decisions that cannot be undone leave no room to recover from an error after the fact.',
    weight: 5,
  },
  {
    id: 'ASP-003',
    targetCategory: 'ai_system_profile',
    when: [
      {
        questionId: 'ai.autonomy_level',
        op: 'in',
        value: ['human_on_the_loop', 'fully_autonomous'],
      },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['account_restriction', 'financial_impact'],
      },
    ],
    level: 'medium',
    rationale:
      'The system restricts accounts or affects people financially without a person approving each action, so errors reach users before anyone reviews them.',
    weight: 3,
  },
  {
    id: 'ASP-004',
    targetCategory: 'ai_system_profile',
    when: [{ questionId: 'ai.model_provenance', op: 'equals', value: 'unknown' }],
    level: 'medium',
    rationale:
      'The origin of the underlying model is not established, so its training data, known failure modes, and update cadence cannot be reasoned about.',
    weight: 3,
  },
  {
    id: 'ASP-005',
    targetCategory: 'ai_system_profile',
    when: [
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
      { questionId: 'ai.system_type', op: 'equals', value: 'detection_enforcement' },
      { questionId: 'ai.decision_impact', op: 'equals', value: 'irreversible_enforcement' },
    ],
    level: 'critical',
    rationale:
      'Fully autonomous enforcement with irreversible consequences is the highest-risk configuration in this framework: the system can permanently act against a person with nothing standing between the model and the outcome.',
    weight: 5,
  },
  {
    id: 'ASP-006',
    targetCategory: 'ai_system_profile',
    when: [
      { questionId: 'ai.system_type', op: 'in', value: ['generative_content', 'conversational'] },
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
    ],
    level: 'medium',
    rationale:
      'Generated output reaches users without review, so the range of what the system can say is bounded only by the model itself.',
    weight: 3,
  },
];

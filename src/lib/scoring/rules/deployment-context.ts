import type { Rule } from '../types';

/** Rules targeting Deployment Context. */
export const DEPLOYMENT_CONTEXT_RULES: Rule[] = [
  {
    id: 'DC-001',
    targetCategory: 'deployment_context',
    when: [
      { questionId: 'deploy.stage', op: 'equals', value: 'full_production' },
      {
        questionId: 'deploy.regulated_sector',
        op: 'includes_any',
        value: ['financial_services', 'healthcare', 'employment', 'housing', 'law_enforcement'],
      },
      {
        questionId: 'deploy.jurisdictional_obligations',
        op: 'in',
        value: ['none_identified', 'identified_unaddressed', 'unknown'],
      },
    ],
    level: 'high',
    rationale:
      'The system runs in production in a regulated domain without its legal obligations identified and addressed. These are domains where automated decisions commonly carry specific duties to explain, appeal, or record.',
    weight: 4,
  },
  {
    id: 'DC-002',
    targetCategory: 'deployment_context',
    when: [
      { questionId: 'deploy.user_awareness', op: 'equals', value: 'not_disclosed' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['account_restriction', 'financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'high',
    rationale:
      'People are subject to consequential automated decisions without being told an AI system is involved, which forecloses their ability to contest it on those grounds.',
    weight: 4,
  },
  {
    id: 'DC-003',
    targetCategory: 'deployment_context',
    when: [{ questionId: 'deploy.user_awareness', op: 'equals', value: 'buried_in_terms' }],
    level: 'medium',
    rationale:
      'AI involvement is disclosed only in terms of service, which in practice means most affected users do not know.',
    weight: 2,
  },
  {
    id: 'DC-004',
    targetCategory: 'deployment_context',
    when: [
      { questionId: 'deploy.stage', op: 'equals', value: 'full_production' },
      { questionId: 'deploy.regulated_sector', op: 'includes_any', value: ['education'] },
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
    ],
    level: 'high',
    rationale:
      'The system operates in education with minors in production. Educational settings carry both a captive audience and heightened duties of care.',
    weight: 4,
  },
];

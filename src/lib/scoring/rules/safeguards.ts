import type { Rule } from '../types';

/** Rules targeting Safeguards — the controls already in place. */
export const SAFEGUARDS_RULES: Rule[] = [
  {
    id: 'SG-001',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'safeguards.appeals_process', op: 'equals', value: 'none' },
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
    ],
    level: 'high',
    rationale:
      'A fully autonomous system with no appeals process gives affected users no route to challenge a decision that no person made.',
    weight: 5,
  },
  {
    id: 'SG-002',
    targetCategory: 'safeguards',
    when: [{ questionId: 'safeguards.appeals_process', op: 'equals', value: 'exists_slow' }],
    level: 'medium',
    rationale:
      'An appeals process exists but typically takes more than a week. For a wrongly-actioned user, the delay is part of the harm.',
    weight: 3,
  },
  {
    id: 'SG-003',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
      { questionId: 'safeguards.content_boundaries', op: 'equals', value: 'none' },
    ],
    level: 'critical',
    rationale:
      'A system used by children has no topic or content boundaries at all. Nothing constrains what the system can surface or say to a minor.',
    weight: 5,
  },
  {
    id: 'SG-004',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'safeguards.content_boundaries', op: 'equals', value: 'keyword_only' },
      {
        questionId: 'ai.system_type',
        op: 'in',
        value: ['generative_content', 'conversational', 'recommendation'],
      },
    ],
    level: 'medium',
    rationale:
      'Content controls are keyword-based only. Keyword filtering catches the phrasing it was written for and little else, which is a weak defence for a system that produces or ranks open-ended content.',
    weight: 3,
  },
  {
    id: 'SG-005',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'safeguards.incident_response_plan', op: 'is_false' },
      { questionId: 'deploy.stage', op: 'equals', value: 'full_production' },
    ],
    level: 'medium',
    rationale:
      'The system is in production with no documented plan for what to do when it causes harm, including who can switch it off.',
    weight: 4,
  },
  {
    id: 'SG-006',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'safeguards.red_teaming', op: 'equals', value: 'none' },
      { questionId: 'ai.system_type', op: 'in', value: ['generative_content', 'conversational'] },
    ],
    level: 'high',
    rationale:
      'A generative or conversational system has never been adversarially tested, so its behaviour under deliberate pressure is unknown.',
    weight: 4,
  },
  {
    id: 'SG-007',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'safeguards.rate_limiting', op: 'is_false' },
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['account_restriction', 'financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'medium',
    rationale:
      'Nothing caps how many consequential actions the system can take. A malfunction can run to the full size of the user base before anyone intervenes.',
    weight: 4,
  },
  {
    id: 'SG-008',
    targetCategory: 'safeguards',
    when: [
      { questionId: 'safeguards.appeals_process', op: 'equals', value: 'none' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'high',
    rationale:
      'People denied money, credit, or access have no way to contest the decision. Where the consequence is material, an appeals mechanism is the minimum remedy.',
    weight: 5,
  },
];

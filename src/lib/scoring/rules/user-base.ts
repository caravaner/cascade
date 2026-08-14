import type { Rule } from '../types';

/** Rules targeting User Base — who is exposed, and on what terms. */
export const USER_BASE_RULES: Rule[] = [
  {
    id: 'UB-001',
    targetCategory: 'user_base',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
      { questionId: 'users.scale', op: 'in', value: ['1m_10m', 'over_10m'] },
    ],
    level: 'high',
    rationale:
      'Minors are among the exposed population, at a scale where even a low error rate reaches a large number of them.',
    weight: 4,
  },
  {
    id: 'UB-002',
    targetCategory: 'user_base',
    when: [{ questionId: 'users.includes_minors', op: 'equals', value: 'unknown' }],
    level: 'medium',
    rationale:
      'Whether minors use the system is not known. Not knowing is treated as a risk in its own right — the protections that would apply cannot be designed without the answer.',
    weight: 4,
  },
  {
    id: 'UB-003',
    targetCategory: 'user_base',
    when: [
      { questionId: 'users.opt_out_available', op: 'is_false' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'medium',
    rationale:
      'Users cannot opt out of a system that can materially affect them, so exposure is mandatory rather than chosen.',
    weight: 3,
  },
  {
    id: 'UB-004',
    targetCategory: 'user_base',
    when: [
      { questionId: 'users.geographic_scope', op: 'equals', value: 'global' },
      {
        questionId: 'deploy.jurisdictional_obligations',
        op: 'in',
        value: ['none_identified', 'unknown'],
      },
    ],
    level: 'medium',
    rationale:
      'The system operates globally, but the legal obligations that follow from that footprint have not been established.',
    weight: 3,
  },
  {
    id: 'UB-005',
    targetCategory: 'user_base',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
      { questionId: 'users.age_verification', op: 'equals', value: 'none' },
    ],
    level: 'high',
    rationale:
      'Minors are present and age is never established, so the platform cannot distinguish an adult user from a child at any point in the product.',
    weight: 4,
  },
  {
    id: 'UB-006',
    targetCategory: 'user_base',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
      { questionId: 'users.age_verification', op: 'equals', value: 'self_declared' },
    ],
    level: 'medium',
    rationale:
      'Age is self-declared, which any user motivated to bypass it can bypass in a single form field. It establishes what a user is willing to claim, not how old they are.',
    weight: 3,
  },
];

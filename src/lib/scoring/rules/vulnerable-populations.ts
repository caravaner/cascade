import type { Rule } from '../types';

const AT_RISK_GROUPS = [
  'minors',
  'elderly',
  'disabled',
  'low_literacy',
  'non_native_speakers',
  'economically_precarious',
];

/**
 * Rules targeting Vulnerable Populations.
 *
 * VP-001 is the framework's signature rule: confirmed minors with no age
 * verification is treated as Critical on its own, without needing a second
 * aggravating factor. A platform in that position cannot apply any
 * minor-specific protection, because it cannot tell who the minors are.
 */
export const VULNERABLE_POPULATIONS_RULES: Rule[] = [
  {
    id: 'VP-001',
    targetCategory: 'vulnerable_populations',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
      { questionId: 'users.age_verification', op: 'equals', value: 'none' },
    ],
    level: 'critical',
    rationale:
      'Minors are confirmed users and no age verification exists. Every protection that would depend on knowing a user is a child — different defaults, different ranking, different content boundaries — is unavailable, because the platform cannot identify them.',
    weight: 5,
  },
  {
    id: 'VP-002',
    targetCategory: 'vulnerable_populations',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'unknown' },
      { questionId: 'users.age_verification', op: 'equals', value: 'none' },
    ],
    level: 'high',
    rationale:
      'It is not known whether minors use the system, and nothing is in place that would establish it. Absence of evidence is not evidence of absence.',
    weight: 5,
  },
  {
    id: 'VP-003',
    targetCategory: 'vulnerable_populations',
    when: [
      { questionId: 'vuln.groups_present', op: 'includes_any', value: AT_RISK_GROUPS },
      { questionId: 'vuln.tailored_protections', op: 'equals', value: 'none' },
    ],
    level: 'high',
    rationale:
      'At-risk groups are among the affected users, but every user is treated identically. Uniform treatment of unequal exposure produces unequal outcomes.',
    weight: 5,
  },
  {
    id: 'VP-004',
    targetCategory: 'vulnerable_populations',
    when: [{ questionId: 'vuln.groups_present', op: 'includes_any', value: ['unknown'] }],
    level: 'medium',
    rationale:
      'Which vulnerable groups are affected has not been examined, so the question of tailored protection cannot yet be asked.',
    weight: 3,
  },
  {
    id: 'VP-005',
    targetCategory: 'vulnerable_populations',
    when: [
      { questionId: 'vuln.disproportionate_impact_tested', op: 'equals', value: 'no' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'high',
    rationale:
      'The system makes consequential decisions and has never been tested for disproportionate impact, so an error rate concentrated in one group would be indistinguishable from an even one.',
    weight: 4,
  },
  {
    id: 'VP-006',
    targetCategory: 'vulnerable_populations',
    when: [
      { questionId: 'vuln.groups_present', op: 'includes_any', value: ['disabled'] },
      { questionId: 'vuln.accessibility_tested', op: 'is_false' },
    ],
    level: 'medium',
    rationale:
      'Users with disabilities are affected and the system has not been tested for accessibility.',
    weight: 3,
  },
  {
    id: 'VP-007',
    targetCategory: 'vulnerable_populations',
    when: [
      {
        questionId: 'vuln.groups_present',
        op: 'includes_any',
        value: ['economically_precarious'],
      },
      { questionId: 'safeguards.appeals_process', op: 'in', value: ['none', 'exists_slow'] },
    ],
    level: 'high',
    rationale:
      'Users whose livelihood depends on the service face a slow or absent appeals process. For this group the delay is itself the harm, regardless of how the appeal eventually resolves.',
    weight: 5,
  },
  {
    id: 'VP-008',
    targetCategory: 'vulnerable_populations',
    when: [
      { questionId: 'users.includes_minors', op: 'equals', value: 'yes' },
      { questionId: 'vuln.tailored_protections', op: 'equals', value: 'none' },
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
    ],
    level: 'critical',
    rationale:
      'Children are exposed to a system that acts with no human involvement and no protections designed for them. Where the entire product is aimed at minors, general-purpose safeguards are not a partial answer — they are the wrong answer.',
    weight: 5,
  },
];

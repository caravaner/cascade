import type { Rule } from '../types';

/** Rules targeting Potential Harms. */
export const POTENTIAL_HARMS_RULES: Rule[] = [
  {
    id: 'PH-001',
    targetCategory: 'potential_harms',
    when: [{ questionId: 'harms.severity_worst_case', op: 'equals', value: 'severe' }],
    level: 'high',
    rationale:
      'The worst realistic outcome for an affected person is lasting damage to their safety, livelihood, or wellbeing.',
    weight: 5,
  },
  {
    id: 'PH-002',
    targetCategory: 'potential_harms',
    when: [
      { questionId: 'harms.severity_worst_case', op: 'equals', value: 'severe' },
      { questionId: 'harms.affected_scale', op: 'equals', value: 'population_wide' },
    ],
    level: 'critical',
    rationale:
      'Severe harm can reach the entire user population at once. A single systematic failure would not be an incident but an event.',
    weight: 5,
  },
  {
    id: 'PH-003',
    targetCategory: 'potential_harms',
    when: [
      {
        questionId: 'harms.categories',
        op: 'includes_any',
        value: ['physical_safety', 'discrimination'],
      },
      { questionId: 'harms.assessment_conducted', op: 'equals', value: 'none' },
    ],
    level: 'high',
    rationale:
      'Physical-safety or discrimination risk is acknowledged, but no harm assessment has been carried out to establish where it concentrates.',
    weight: 5,
  },
  {
    id: 'PH-004',
    targetCategory: 'potential_harms',
    when: [
      { questionId: 'harms.assessment_conducted', op: 'equals', value: 'none' },
      { questionId: 'harms.severity_worst_case', op: 'in', value: ['serious', 'severe'] },
    ],
    level: 'high',
    rationale:
      'The system can cause serious harm and no assessment has been performed, so the harm profile rests on assumption rather than analysis.',
    weight: 4,
  },
  {
    id: 'PH-005',
    targetCategory: 'potential_harms',
    when: [
      { questionId: 'harms.categories', op: 'includes_any', value: ['none_identified'] },
      { questionId: 'harms.severity_worst_case', op: 'not_equals', value: 'negligible' },
    ],
    level: 'medium',
    rationale:
      'No harm category was identified, yet the stated worst case is more than negligible. The two answers disagree, which usually means the harm has a shape nobody has named yet.',
    weight: 3,
  },
  {
    id: 'PH-006',
    targetCategory: 'potential_harms',
    when: [
      { questionId: 'harms.severity_worst_case', op: 'equals', value: 'serious' },
      { questionId: 'harms.affected_scale', op: 'equals', value: 'population_wide' },
    ],
    level: 'high',
    rationale:
      'Serious harm can affect the whole user population simultaneously rather than one person at a time.',
    weight: 4,
  },
];

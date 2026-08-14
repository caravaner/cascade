import type { Question } from '../types';

export const POTENTIAL_HARMS_QUESTIONS: Question[] = [
  {
    id: 'harms.categories',
    categoryId: 'potential_harms',
    type: 'multi_select',
    prompt: 'Which kinds of harm could this system plausibly cause?',
    helpText:
      'Answer for what is plausible, not only what has happened. Selecting nothing is itself a finding worth examining.',
    required: true,
    options: [
      { value: 'none_identified', label: 'None identified' },
      { value: 'physical_safety', label: 'Physical safety' },
      { value: 'financial_loss', label: 'Financial loss' },
      { value: 'discrimination', label: 'Discrimination or unfair treatment' },
      { value: 'privacy_violation', label: 'Privacy violation' },
      { value: 'psychological_harm', label: 'Psychological harm' },
      { value: 'misinformation', label: 'Spread of misinformation' },
      { value: 'exclusion_from_service', label: 'Wrongful exclusion from a service' },
    ],
  },
  {
    id: 'harms.severity_worst_case',
    categoryId: 'potential_harms',
    type: 'single_select',
    prompt: 'In the worst realistic case, how severe is the harm to one affected person?',
    required: true,
    options: [
      { value: 'negligible', label: 'Negligible — an annoyance' },
      { value: 'moderate', label: 'Moderate — recoverable inconvenience or loss' },
      { value: 'serious', label: 'Serious — significant financial, reputational, or emotional damage' },
      { value: 'severe', label: 'Severe — lasting damage to safety, livelihood, or wellbeing' },
    ],
  },
  {
    id: 'harms.affected_scale',
    categoryId: 'potential_harms',
    type: 'single_select',
    prompt: 'If the system fails systematically, how many people are affected at once?',
    required: true,
    options: [
      { value: 'individual', label: 'One person at a time' },
      { value: 'group', label: 'An identifiable group' },
      { value: 'population_wide', label: 'The whole user population' },
    ],
  },
  {
    id: 'harms.assessment_conducted',
    categoryId: 'potential_harms',
    type: 'single_select',
    prompt: 'Has a harm assessment been carried out for this system?',
    required: true,
    options: [
      { value: 'none', label: 'No' },
      { value: 'informal', label: 'Informally — discussed but not written down' },
      { value: 'documented', label: 'Yes — documented and reviewed' },
    ],
  },
  {
    id: 'harms.additional_context',
    categoryId: 'potential_harms',
    type: 'text',
    prompt: 'Anything else about potential harms an assessor should know? (optional)',
    helpText: 'Passed to the analysis layer for context. Not scored.',
    required: false,
    maxLength: 1000,
    contextOnly: true,
  },
];

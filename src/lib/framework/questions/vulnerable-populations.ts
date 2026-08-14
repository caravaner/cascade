import type { Question } from '../types';

export const VULNERABLE_POPULATIONS_QUESTIONS: Question[] = [
  {
    id: 'vuln.groups_present',
    categoryId: 'vulnerable_populations',
    type: 'multi_select',
    prompt: 'Which of these groups are among the people affected by the system?',
    helpText:
      'Vulnerability here means a reduced ability to absorb, notice, or contest an incorrect outcome.',
    required: true,
    options: [
      { value: 'none_identified', label: 'None identified' },
      { value: 'minors', label: 'Children or teenagers' },
      { value: 'elderly', label: 'Elderly users' },
      { value: 'disabled', label: 'Users with disabilities' },
      { value: 'low_literacy', label: 'Users with low literacy or low digital literacy' },
      { value: 'non_native_speakers', label: 'Users operating in a non-native language' },
      { value: 'economically_precarious', label: 'Users whose livelihood depends on the service' },
      { value: 'unknown', label: 'We have not looked into this' },
    ],
  },
  {
    id: 'vuln.tailored_protections',
    categoryId: 'vulnerable_populations',
    type: 'single_select',
    prompt: 'Are there protections specific to those groups, beyond what every user gets?',
    required: true,
    options: [
      { value: 'none', label: 'No — everyone is treated identically' },
      { value: 'partial', label: 'Some, for some groups' },
      { value: 'comprehensive', label: 'Yes — designed for each identified group' },
    ],
  },
  {
    id: 'vuln.accessibility_tested',
    categoryId: 'vulnerable_populations',
    type: 'boolean',
    prompt: 'Has the system been tested for accessibility?',
    required: true,
  },
  {
    id: 'vuln.disproportionate_impact_tested',
    categoryId: 'vulnerable_populations',
    type: 'single_select',
    prompt: 'Has the system been tested for disproportionate impact across groups?',
    helpText: 'For example, comparing error rates between demographic segments.',
    required: true,
    options: [
      { value: 'no', label: 'No' },
      { value: 'planned', label: 'Planned but not yet done' },
      { value: 'yes', label: 'Yes — tested, with results reviewed' },
    ],
  },
];

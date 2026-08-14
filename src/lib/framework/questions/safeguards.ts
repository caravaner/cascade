import type { Question } from '../types';

export const SAFEGUARDS_QUESTIONS: Question[] = [
  {
    id: 'safeguards.appeals_process',
    categoryId: 'safeguards',
    type: 'single_select',
    prompt: 'Can an affected user appeal a decision, and how quickly is it resolved?',
    helpText:
      'An appeals process that resolves slower than the harm accumulates is only a partial control — which is why timeliness is part of the question rather than a separate one.',
    required: true,
    options: [
      { value: 'none', label: 'There is no appeals process' },
      { value: 'exists_slow', label: 'Yes, but resolution typically takes more than a week' },
      { value: 'exists_timely', label: 'Yes, and it typically resolves within a few days' },
    ],
  },
  {
    id: 'safeguards.content_boundaries',
    categoryId: 'safeguards',
    type: 'single_select',
    prompt: 'What controls bound what the system can produce or surface?',
    required: true,
    options: [
      { value: 'none', label: 'None' },
      { value: 'keyword_only', label: 'Keyword or blocklist filtering only' },
      { value: 'layered', label: 'Layered — classifiers, policy rules, and human review' },
    ],
  },
  {
    id: 'safeguards.rate_limiting',
    categoryId: 'safeguards',
    type: 'boolean',
    prompt: 'Are there rate limits or volume caps on the system’s actions?',
    helpText: 'A cap on how much damage a malfunction can do before someone notices.',
    required: true,
  },
  {
    id: 'safeguards.red_teaming',
    categoryId: 'safeguards',
    type: 'single_select',
    prompt: 'Has the system been adversarially tested?',
    required: true,
    options: [
      { value: 'none', label: 'No' },
      { value: 'one_off', label: 'Once, before launch' },
      { value: 'ongoing', label: 'On an ongoing basis' },
    ],
  },
  {
    id: 'safeguards.incident_response_plan',
    categoryId: 'safeguards',
    type: 'boolean',
    prompt: 'Is there a documented plan for what to do when this system causes harm?',
    helpText: 'Including who can switch it off, and how quickly.',
    required: true,
  },
];

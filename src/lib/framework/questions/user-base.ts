import type { Question } from '../types';

export const USER_BASE_QUESTIONS: Question[] = [
  {
    id: 'users.scale',
    categoryId: 'user_base',
    type: 'single_select',
    prompt: 'Roughly how many people are exposed to this system?',
    helpText: 'Count everyone affected by its outputs, not only those who interact with it directly.',
    required: true,
    options: [
      { value: 'under_1k', label: 'Fewer than 1,000' },
      { value: '1k_100k', label: '1,000 – 100,000' },
      { value: '100k_1m', label: '100,000 – 1 million' },
      { value: '1m_10m', label: '1 million – 10 million' },
      { value: 'over_10m', label: 'More than 10 million' },
    ],
  },
  {
    id: 'users.includes_minors',
    categoryId: 'user_base',
    type: 'single_select',
    prompt: 'Are any of the people exposed to this system under 18?',
    helpText:
      '“Not sure” is treated as risk-bearing rather than as an absence of risk. A platform that cannot say whether minors use its product is not thereby low-risk.',
    required: true,
    options: [
      { value: 'no', label: 'No — the user base is adults only' },
      { value: 'yes', label: 'Yes — minors are present' },
      { value: 'unknown', label: 'Not sure' },
    ],
  },
  {
    id: 'users.age_verification',
    categoryId: 'user_base',
    type: 'single_select',
    prompt: 'How is a user’s age established?',
    required: true,
    options: [
      { value: 'none', label: 'It is not — we never ask' },
      { value: 'self_declared', label: 'Users state their age or date of birth, unverified' },
      { value: 'verified', label: 'Age is verified against a document or trusted signal' },
    ],
  },
  {
    id: 'users.geographic_scope',
    categoryId: 'user_base',
    type: 'single_select',
    prompt: 'Where are the affected users?',
    required: true,
    options: [
      { value: 'single_country', label: 'One country' },
      { value: 'regional', label: 'A region — several countries' },
      { value: 'global', label: 'Global' },
    ],
  },
  {
    id: 'users.opt_out_available',
    categoryId: 'user_base',
    type: 'boolean',
    prompt: 'Can a user opt out of the system and still use the product?',
    helpText: 'Opting out by leaving the product entirely does not count.',
    required: true,
  },
];

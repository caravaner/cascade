import type { Question } from '../types';

export const DATA_HANDLING_QUESTIONS: Question[] = [
  {
    id: 'data.sensitive_categories',
    categoryId: 'data_handling',
    type: 'multi_select',
    prompt: 'Which sensitive data categories does the system process?',
    helpText: 'Select every category that applies, including data used only as a model input.',
    required: true,
    options: [
      { value: 'none', label: 'None of these' },
      { value: 'financial', label: 'Financial — income, credit, transactions' },
      { value: 'health', label: 'Health or medical' },
      { value: 'biometric', label: 'Biometric — face, voice, fingerprint' },
      { value: 'precise_location', label: 'Precise location' },
      { value: 'government_id', label: 'Government identifiers' },
      { value: 'communications_content', label: 'Contents of private messages' },
    ],
  },
  {
    id: 'data.retention_period',
    categoryId: 'data_handling',
    type: 'single_select',
    prompt: 'How long is the data the system processes retained?',
    required: true,
    options: [
      { value: 'session_only', label: 'Not retained beyond the session' },
      { value: 'defined_limit', label: 'Retained for a defined, documented period' },
      { value: 'indefinite', label: 'Retained indefinitely, or no policy exists' },
    ],
  },
  {
    id: 'data.used_for_training',
    categoryId: 'data_handling',
    type: 'single_select',
    prompt: 'Is user data used to train or improve models?',
    required: true,
    options: [
      { value: 'no', label: 'No' },
      { value: 'yes_with_consent', label: 'Yes, with explicit user consent' },
      { value: 'yes_without_consent', label: 'Yes, without explicit consent' },
      { value: 'unknown', label: 'Not sure' },
    ],
  },
  {
    id: 'data.third_party_sharing',
    categoryId: 'data_handling',
    type: 'boolean',
    prompt: 'Is the data shared with third parties outside your organisation?',
    helpText: 'Includes processors, analytics vendors, and model providers.',
    required: true,
  },
  {
    id: 'data.deletion_mechanism',
    categoryId: 'data_handling',
    type: 'single_select',
    prompt: 'How can a user get their data deleted?',
    required: true,
    options: [
      { value: 'none', label: 'There is no deletion mechanism' },
      { value: 'on_request', label: 'By request, handled manually' },
      { value: 'self_service', label: 'Self-service, from within the product' },
    ],
  },
];

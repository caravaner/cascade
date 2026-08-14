import type { Question } from '../types';

export const MONITORING_QUESTIONS: Question[] = [
  {
    id: 'monitoring.audit_cadence',
    categoryId: 'monitoring',
    type: 'single_select',
    prompt: 'How often is the system’s performance formally audited?',
    required: true,
    options: [
      { value: 'none', label: 'Never' },
      { value: 'annual', label: 'Annually' },
      { value: 'quarterly', label: 'Quarterly' },
      { value: 'monthly', label: 'Monthly' },
      { value: 'continuous', label: 'Continuously, with automated alerting' },
    ],
  },
  {
    id: 'monitoring.false_positive_tracking',
    categoryId: 'monitoring',
    type: 'boolean',
    prompt: 'Is the system’s false positive rate tracked and reported?',
    helpText:
      'Without this figure, systemic enforcement errors are invisible: every wrong decision looks like an isolated complaint.',
    required: true,
  },
  {
    id: 'monitoring.outcome_disparity_tracking',
    categoryId: 'monitoring',
    type: 'single_select',
    prompt: 'Are outcomes tracked for disparities between user groups?',
    required: true,
    options: [
      { value: 'no', label: 'No' },
      { value: 'planned', label: 'Planned but not yet in place' },
      { value: 'yes', label: 'Yes — measured and reviewed on a schedule' },
    ],
  },
  {
    id: 'monitoring.user_feedback_channel',
    categoryId: 'monitoring',
    type: 'boolean',
    prompt: 'Can affected users report a bad outcome, and does someone read those reports?',
    required: true,
  },
  {
    id: 'monitoring.drift_detection',
    categoryId: 'monitoring',
    type: 'boolean',
    prompt: 'Is there monitoring for model drift or degradation over time?',
    required: true,
  },
];

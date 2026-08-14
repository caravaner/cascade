import type { Question } from '../types';

export const HUMAN_OVERSIGHT_QUESTIONS: Question[] = [
  {
    id: 'oversight.review_coverage',
    categoryId: 'human_oversight',
    type: 'single_select',
    prompt: 'What proportion of the system’s decisions does a human review?',
    required: true,
    options: [
      { value: 'none', label: 'None' },
      { value: 'sample', label: 'A sample, reviewed periodically' },
      { value: 'flagged_only', label: 'Only decisions the system itself flags as uncertain' },
      { value: 'all_decisions', label: 'Every decision' },
    ],
  },
  {
    id: 'oversight.pre_action_review',
    categoryId: 'human_oversight',
    type: 'boolean',
    prompt: 'Does a human check the decision *before* it takes effect?',
    helpText:
      'The distinction that matters is timing. Review after an account is suspended is a different control from review that prevents the suspension.',
    required: true,
  },
  {
    id: 'oversight.reviewer_authority',
    categoryId: 'human_oversight',
    type: 'single_select',
    prompt: 'What authority do the human reviewers have?',
    helpText:
      'Oversight that cannot change an outcome is documentation, not a control.',
    required: true,
    options: [
      { value: 'none', label: 'There are no reviewers' },
      { value: 'advisory', label: 'They can raise concerns, but not change the outcome' },
      { value: 'can_override', label: 'They can override the system directly' },
    ],
  },
  {
    id: 'oversight.reviewer_training',
    categoryId: 'human_oversight',
    type: 'single_select',
    prompt: 'What training do reviewers receive for this system specifically?',
    required: true,
    options: [
      { value: 'none', label: 'None' },
      { value: 'informal', label: 'Informal — shadowing or written notes' },
      { value: 'formal_program', label: 'A formal programme with assessment' },
    ],
  },
  {
    id: 'oversight.escalation_path',
    categoryId: 'human_oversight',
    type: 'boolean',
    prompt: 'Is there a defined path to escalate a decision beyond the first reviewer?',
    required: true,
  },
];

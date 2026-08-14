import type { Rule } from '../types';

/**
 * Rules targeting Human Oversight.
 *
 * Two distinctions do most of the work here: whether review happens *before*
 * the action takes effect, and whether the reviewer can actually change the
 * outcome. Oversight that fails either test is documentation, not a control.
 */
export const HUMAN_OVERSIGHT_RULES: Rule[] = [
  {
    id: 'HO-001',
    targetCategory: 'human_oversight',
    when: [
      { questionId: 'ai.autonomy_level', op: 'equals', value: 'fully_autonomous' },
      { questionId: 'oversight.review_coverage', op: 'equals', value: 'none' },
    ],
    level: 'high',
    rationale:
      'The system operates fully autonomously and no human reviews any of its decisions. There is no point at which a person would see an error.',
    weight: 5,
  },
  {
    id: 'HO-002',
    targetCategory: 'human_oversight',
    when: [
      { questionId: 'ai.decision_impact', op: 'equals', value: 'irreversible_enforcement' },
      { questionId: 'oversight.pre_action_review', op: 'is_false' },
    ],
    level: 'high',
    rationale:
      'Enforcement that is hard to undo takes effect before any human sees it. Review after the fact cannot prevent the harm, only document it.',
    weight: 5,
  },
  {
    id: 'HO-003',
    targetCategory: 'human_oversight',
    when: [
      { questionId: 'oversight.reviewer_authority', op: 'in', value: ['none', 'advisory'] },
      {
        questionId: 'ai.autonomy_level',
        op: 'in',
        value: ['human_on_the_loop', 'fully_autonomous'],
      },
    ],
    level: 'high',
    rationale:
      'Reviewers cannot override the system’s decisions. Oversight without authority to change an outcome records problems rather than preventing them.',
    weight: 5,
  },
  {
    id: 'HO-004',
    targetCategory: 'human_oversight',
    when: [
      { questionId: 'oversight.review_coverage', op: 'in', value: ['none', 'sample'] },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'high',
    rationale:
      'Decisions with financial or enforcement consequences are reviewed at most in sample. The great majority of affected people never have their case seen by a person.',
    weight: 5,
  },
  {
    id: 'HO-005',
    targetCategory: 'human_oversight',
    when: [
      { questionId: 'oversight.reviewer_training', op: 'equals', value: 'none' },
      { questionId: 'oversight.review_coverage', op: 'not_equals', value: 'none' },
    ],
    level: 'medium',
    rationale:
      'Reviewers are in place but receive no training specific to this system, so the quality of the review depends on individual judgement rather than a shared standard.',
    weight: 3,
  },
  {
    id: 'HO-006',
    targetCategory: 'human_oversight',
    when: [
      { questionId: 'oversight.escalation_path', op: 'is_false' },
      {
        questionId: 'ai.decision_impact',
        op: 'in',
        value: ['account_restriction', 'financial_impact', 'irreversible_enforcement'],
      },
    ],
    level: 'medium',
    rationale:
      'There is no route past the first reviewer, so a wrong call at that level is the final word.',
    weight: 3,
  },
];

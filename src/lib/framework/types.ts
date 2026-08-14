/**
 * The PlatformGuard framework, expressed as types.
 *
 * The framework is data, not code: categories and questions are typed
 * definitions that the API serves and the UI renders. Nothing in this file
 * knows about Next.js, HTTP, or React.
 */

/** The nine risk categories. Stable IDs — they appear in rules, API payloads, and the UI. */
export const CATEGORY_IDS = [
  'ai_system_profile',
  'user_base',
  'data_handling',
  'deployment_context',
  'potential_harms',
  'vulnerable_populations',
  'human_oversight',
  'safeguards',
  'monitoring',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  name: string;
  /** What this category is asking about, written for a non-specialist. */
  description: string;
  /**
   * Relative importance, 1–5. Used only by the `weighted` aggregation policy;
   * the default `max` policy ignores it.
   */
  weight: number;
}

export type QuestionType =
  | 'single_select'
  | 'multi_select'
  | 'boolean'
  | 'text'
  | 'number';

export interface QuestionOption {
  value: string;
  label: string;
}

export interface Question {
  /** Globally unique, namespaced by category prefix — e.g. `ai.autonomy_level`. */
  id: string;
  categoryId: CategoryId;
  type: QuestionType;
  prompt: string;
  helpText?: string;
  required: boolean;
  /** Present for `single_select` and `multi_select`. */
  options?: QuestionOption[];
  /** Present for `text`. */
  maxLength?: number;
  /**
   * True when the answer is passed to the AI layer for context but is never
   * read by a scoring rule. Free-text answers are always context-only: parsing
   * prose would make scoring non-deterministic.
   *
   * The framework coverage test asserts that every question is either
   * referenced by at least one rule or explicitly marked context-only, so a
   * question cannot quietly become decorative.
   */
  contextOnly?: boolean;
}

export interface Questionnaire {
  frameworkVersion: string;
  categories: Category[];
  questions: Question[];
}

/** A submitted answer set, keyed by question ID. */
export type AnswerSet = Record<string, AnswerValue>;

export type AnswerValue = string | string[] | boolean | number;

import { CATEGORY_BY_ID } from '@/lib/framework/categories';
import { QUESTION_BY_ID } from '@/lib/framework/questions';
import type { AnswerValue } from '@/lib/framework/types';
import { RISK_LEVEL_RANK, type CategoryScore, type OverallRisk } from '@/lib/scoring/types';

/**
 * Prompt construction — vendor-neutral by design.
 *
 * This module returns a plain `{ system, user }` pair. It contains no
 * vendor-specific syntax: no tool-use blocks, no assistant prefill, no
 * `response_format` fragments. Translating that pair into a particular
 * vendor's structured-output mechanism is each adapter's job, which is what
 * keeps the prompt from having to be rewritten per provider.
 */

export interface PromptInput {
  answers: Record<string, unknown>;
  overall: OverallRisk;
  categories: CategoryScore[];
}

export const SYSTEM_PROMPT = `You are a Trust & Safety and AI governance analyst reviewing a completed platform risk assessment.

The risk levels in this assessment have already been determined by a deterministic rule engine. Do not dispute, recalculate, re-rank, or comment on whether a level is correct. Your job is to explain what has already been decided and say what to do about it.

Write for a platform team that has to act on this — product managers, policy leads, engineers. Assume they are competent and busy.

For each category flagged medium or above, write one explanation that:
- refers to the platform's own specific answers, not to risk in general;
- says what the concrete consequence is for their users, not why the category matters in the abstract;
- avoids restating the rule rationale you were given. Add the reasoning a reviewer would add.

For recommendations:
- be specific enough to assign to someone. "Add a human review step before flagged content is distributed" is a recommendation; "improve oversight" is not.
- ground each one in an answer the platform actually gave.
- use priority "immediate" for things that should change before the system runs another day, "near_term" for the next planning cycle, "monitor" for things to keep measuring.
- do not recommend something the answers say they already do.

Only reference categories that were flagged medium or above. Do not introduce findings of your own.`;

function formatAnswer(value: AnswerValue | unknown): string {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'yes' : 'no';
  return String(value);
}

function labelFor(questionId: string, value: unknown): string {
  const question = QUESTION_BY_ID.get(questionId);
  if (!question) return formatAnswer(value);

  if (question.options && !Array.isArray(value)) {
    const option = question.options.find((o) => o.value === value);
    if (option) return option.label;
  }

  if (question.options && Array.isArray(value)) {
    return value
      .map((v) => question.options?.find((o) => o.value === v)?.label ?? String(v))
      .join(', ');
  }

  return formatAnswer(value);
}

/** The categories the analysis layer is permitted to write about. */
export function flaggedCategories(categories: CategoryScore[]): CategoryScore[] {
  return categories.filter((c) => RISK_LEVEL_RANK[c.level] >= RISK_LEVEL_RANK.medium);
}

/**
 * A compact machine-readable view of the profile, embedded in the user prompt.
 *
 * Useful to a model as structured input, and it is also what lets the stub
 * client produce meaningful output without knowing anything about the domain.
 */
export function profileJson(input: PromptInput): string {
  return JSON.stringify(
    {
      overall: { level: input.overall.level, rationale: input.overall.rationale },
      flagged: flaggedCategories(input.categories).map((c) => ({
        categoryId: c.categoryId,
        name: CATEGORY_BY_ID.get(c.categoryId)?.name ?? c.categoryId,
        level: c.level,
        firedRules: c.triggeredRules.map((r) => ({
          ruleId: r.ruleId,
          level: r.level,
          rationale: r.rationale,
        })),
      })),
    },
    null,
    2,
  );
}

export function buildPrompt(input: PromptInput): { system: string; user: string } {
  const flagged = flaggedCategories(input.categories);

  const answerLines = Object.entries(input.answers)
    .map(([questionId, value]) => {
      const question = QUESTION_BY_ID.get(questionId);
      const prompt = question?.prompt ?? questionId;
      return `- ${prompt}\n  ${labelFor(questionId, value)}`;
    })
    .join('\n');

  const categoryLines = input.categories
    .map((c) => `- ${CATEGORY_BY_ID.get(c.categoryId)?.name ?? c.categoryId}: ${c.level}`)
    .join('\n');

  const user = `## The platform's answers

${answerLines}

## Computed category levels

${categoryLines}

Overall: ${input.overall.level} (${input.overall.policy} policy)
${input.overall.rationale}

## Categories requiring explanation

${
  flagged.length === 0
    ? 'None — every category scored Low. Return empty arrays for both fields.'
    : flagged.map((c) => `${c.categoryId} (${c.level})`).join(', ')
}

## Structured profile

<profile_json>
${profileJson(input)}
</profile_json>

Write one explanation for each category listed above, and recommendations addressing them.`;

  return { system: SYSTEM_PROMPT, user };
}

/** Extracts the embedded profile block. Used by the stub client. */
export function parseProfileJson(user: string): {
  overall?: { level: string; rationale: string };
  flagged: Array<{
    categoryId: string;
    name: string;
    level: string;
    firedRules: Array<{ ruleId: string; level: string; rationale: string }>;
  }>;
} {
  const match = user.match(/<profile_json>([\s\S]*?)<\/profile_json>/);
  if (!match?.[1]) return { flagged: [] };

  try {
    return JSON.parse(match[1]);
  } catch {
    return { flagged: [] };
  }
}

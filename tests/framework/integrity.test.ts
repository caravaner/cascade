import { describe, expect, it } from 'vitest';
import { checkFrameworkIntegrity } from '@/lib/framework/integrity';
import { checkRuleIntegrity, unreferencedQuestions } from '@/lib/scoring/integrity';
import { QUESTIONS } from '@/lib/framework/questions';
import { RULES } from '@/lib/scoring/rules';

/**
 * These are the tests that stop a renamed question from silently disabling a
 * rule. That failure mode reports *less* risk than is present while still
 * returning a valid, confident-looking profile — the worst direction for a
 * safety tool to fail in.
 */
describe('framework integrity', () => {
  it('has an internally consistent questionnaire', () => {
    const problems = checkFrameworkIntegrity();
    expect(problems, problems.map((p) => `[${p.kind}] ${p.detail}`).join('\n')).toEqual([]);
  });

  it('has rules that only reference questions and options that exist', () => {
    const problems = checkRuleIntegrity();
    expect(
      problems,
      problems.map((p) => `[${p.kind}] ${p.ruleId}: ${p.detail}`).join('\n'),
    ).toEqual([]);
  });

  it('defines all nine categories with at least one rule each', () => {
    const targeted = new Set(RULES.map((r) => r.targetCategory));
    expect(targeted.size).toBe(9);
  });

  it('gives every rule a stable ID and a usable rationale', () => {
    for (const rule of RULES) {
      expect(rule.id).toMatch(/^[A-Z]{2,3}-\d{3}$/);
      expect(rule.rationale.length).toBeGreaterThan(30);
    }
  });
});

describe('question coverage', () => {
  it('has no decorative questions', () => {
    const orphans = unreferencedQuestions();
    expect(
      orphans,
      `These questions are neither read by a rule nor marked contextOnly:\n  ${orphans.join('\n  ')}`,
    ).toEqual([]);
  });

  it('marks every free-text question as context-only', () => {
    const scoredText = QUESTIONS.filter((q) => q.type === 'text' && !q.contextOnly);
    expect(scoredText.map((q) => q.id)).toEqual([]);
  });

  it('has roughly the intended question count', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(35);
    expect(QUESTIONS.length).toBeLessThanOrEqual(55);
  });
});

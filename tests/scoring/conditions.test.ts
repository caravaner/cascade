import { describe, expect, it } from 'vitest';
import { evaluateAll, evaluateCondition } from '@/lib/scoring/conditions';
import type { AnswerSet } from '@/lib/framework/types';

const answers: AnswerSet = {
  'q.select': 'yes',
  'q.multi': ['minors', 'elderly'],
  'q.bool_true': true,
  'q.bool_false': false,
  'q.number': 5,
};

describe('condition operators', () => {
  it('equals / not_equals', () => {
    expect(evaluateCondition({ questionId: 'q.select', op: 'equals', value: 'yes' }, answers)).toBe(
      true,
    );
    expect(evaluateCondition({ questionId: 'q.select', op: 'equals', value: 'no' }, answers)).toBe(
      false,
    );
    expect(
      evaluateCondition({ questionId: 'q.select', op: 'not_equals', value: 'no' }, answers),
    ).toBe(true);
  });

  it('in', () => {
    expect(
      evaluateCondition({ questionId: 'q.select', op: 'in', value: ['yes', 'maybe'] }, answers),
    ).toBe(true);
    expect(
      evaluateCondition({ questionId: 'q.select', op: 'in', value: ['no', 'maybe'] }, answers),
    ).toBe(false);
  });

  it('includes_any / includes_none', () => {
    expect(
      evaluateCondition({ questionId: 'q.multi', op: 'includes_any', value: ['minors'] }, answers),
    ).toBe(true);
    expect(
      evaluateCondition({ questionId: 'q.multi', op: 'includes_any', value: ['disabled'] }, answers),
    ).toBe(false);
    expect(
      evaluateCondition(
        { questionId: 'q.multi', op: 'includes_none', value: ['disabled'] },
        answers,
      ),
    ).toBe(true);
    expect(
      evaluateCondition({ questionId: 'q.multi', op: 'includes_none', value: ['minors'] }, answers),
    ).toBe(false);
  });

  it('is_true / is_false', () => {
    expect(evaluateCondition({ questionId: 'q.bool_true', op: 'is_true' }, answers)).toBe(true);
    expect(evaluateCondition({ questionId: 'q.bool_false', op: 'is_true' }, answers)).toBe(false);
    expect(evaluateCondition({ questionId: 'q.bool_false', op: 'is_false' }, answers)).toBe(true);
  });

  it('gte / lte', () => {
    expect(evaluateCondition({ questionId: 'q.number', op: 'gte', value: 5 }, answers)).toBe(true);
    expect(evaluateCondition({ questionId: 'q.number', op: 'gte', value: 6 }, answers)).toBe(false);
    expect(evaluateCondition({ questionId: 'q.number', op: 'lte', value: 5 }, answers)).toBe(true);
  });
});

describe('missing answers', () => {
  it('never satisfies a condition', () => {
    expect(evaluateCondition({ questionId: 'q.absent', op: 'equals', value: 'yes' }, answers)).toBe(
      false,
    );
    // Notably including negative operators: an unanswered question is not
    // evidence that the answer differs from some value.
    expect(
      evaluateCondition({ questionId: 'q.absent', op: 'not_equals', value: 'yes' }, answers),
    ).toBe(false);
    expect(evaluateCondition({ questionId: 'q.absent', op: 'is_false' }, answers)).toBe(false);
  });
});

describe('evaluateAll', () => {
  it('requires every condition to hold', () => {
    expect(
      evaluateAll(
        [
          { questionId: 'q.select', op: 'equals', value: 'yes' },
          { questionId: 'q.bool_true', op: 'is_true' },
        ],
        answers,
      ),
    ).toBe(true);

    expect(
      evaluateAll(
        [
          { questionId: 'q.select', op: 'equals', value: 'yes' },
          { questionId: 'q.bool_true', op: 'is_false' },
        ],
        answers,
      ),
    ).toBe(false);
  });
});

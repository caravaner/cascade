import { beforeEach, describe, expect, it } from 'vitest';
import { createAssessment, getAssessment } from '@/lib/assessment/service';
import type { AnalyzeFn } from '@/lib/assessment/types';
import { AppError } from '@/lib/http/errors';
import { MemoryStore } from '@/lib/store/memory';
import { FRAMEWORK_VERSION } from '@/lib/framework/version';
import { EDTECH_TUTORING, SOCIAL_RECOMMENDATION } from '../fixtures';

/**
 * Contract tests for the assessment flow. They exercise the service directly
 * rather than through HTTP, so they run without a server while still covering
 * everything the route handler delegates.
 */

const unavailable: AnalyzeFn = async () => ({
  status: 'unavailable',
  reason: 'Test provider.',
});

let store: MemoryStore;

beforeEach(() => {
  store = new MemoryStore();
});

describe('createAssessment', () => {
  it('returns a complete profile for a valid answer set', async () => {
    const profile = await createAssessment(
      { answers: EDTECH_TUTORING.answers, platformName: 'Test EdTech' },
      { store, policy: 'max', analyze: unavailable },
    );

    expect(profile.assessmentId).toMatch(/^asmt_[0-9a-f]{32}$/);
    expect(profile.frameworkVersion).toBe(FRAMEWORK_VERSION);
    expect(profile.platformName).toBe('Test EdTech');
    expect(profile.categories).toHaveLength(9);
    expect(profile.overall.level).toBe('critical');
    expect(new Date(profile.createdAt).toString()).not.toBe('Invalid Date');
  });

  it('persists the profile so it can be retrieved by ID', async () => {
    const created = await createAssessment(
      { answers: SOCIAL_RECOMMENDATION.answers },
      { store, policy: 'max', analyze: unavailable },
    );

    const fetched = await getAssessment(created.assessmentId, store);
    expect(fetched.assessmentId).toBe(created.assessmentId);
    expect(fetched.overall.level).toBe(created.overall.level);
  });

  it('rejects an incomplete answer set, naming each offending question', async () => {
    const { 'oversight.review_coverage': _omitted, ...incomplete } = SOCIAL_RECOMMENDATION.answers;

    await expect(
      createAssessment({ answers: incomplete }, { store, policy: 'max' }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });

    try {
      await createAssessment({ answers: incomplete }, { store, policy: 'max' });
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      const details = (err as AppError).details;
      expect(details.some((d) => d.field === 'oversight.review_coverage')).toBe(true);
    }
  });

  it('rejects an answer using an option value that does not exist', async () => {
    await expect(
      createAssessment(
        {
          answers: { ...SOCIAL_RECOMMENDATION.answers, 'users.includes_minors': 'perhaps' },
        },
        { store, policy: 'max' },
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('rejects answers to questions that do not exist', async () => {
    await expect(
      createAssessment(
        { answers: { ...SOCIAL_RECOMMENDATION.answers, 'made.up_question': 'yes' } },
        { store, policy: 'max' },
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('rejects a mismatched framework version rather than scoring under new rules', async () => {
    await expect(
      createAssessment(
        { frameworkVersion: '0.9.0', answers: SOCIAL_RECOMMENDATION.answers },
        { store, policy: 'max' },
      ),
    ).rejects.toMatchObject({ code: 'FRAMEWORK_VERSION_MISMATCH' });
  });

  it('accepts the current framework version explicitly', async () => {
    const profile = await createAssessment(
      { frameworkVersion: FRAMEWORK_VERSION, answers: SOCIAL_RECOMMENDATION.answers },
      { store, policy: 'max', analyze: unavailable },
    );
    expect(profile.assessmentId).toBeTruthy();
  });

  it('honours the configured aggregation policy', async () => {
    const withMax = await createAssessment(
      { answers: SOCIAL_RECOMMENDATION.answers },
      { store, policy: 'max', analyze: unavailable },
    );
    const withWeighted = await createAssessment(
      { answers: SOCIAL_RECOMMENDATION.answers },
      { store, policy: 'weighted', analyze: unavailable },
    );

    expect(withMax.overall.level).toBe('critical');
    expect(withWeighted.overall.level).toBe('high');
    // Category levels are identical under both — only the roll-up differs.
    expect(withMax.categories.map((c) => c.level)).toEqual(
      withWeighted.categories.map((c) => c.level),
    );
  });

  it('normalises a blank platform name to null', async () => {
    const profile = await createAssessment(
      { answers: SOCIAL_RECOMMENDATION.answers, platformName: '   ' },
      { store, policy: 'max', analyze: unavailable },
    );
    expect(profile.platformName).toBeNull();
  });
});

describe('createAssessment — the analysis layer cannot break the assessment', () => {
  it('returns a complete profile when the analysis layer throws', async () => {
    const throwing: AnalyzeFn = async () => {
      throw new Error('provider exploded');
    };

    const profile = await createAssessment(
      { answers: EDTECH_TUTORING.answers },
      { store, policy: 'max', analyze: throwing },
    );

    expect(profile.analysis.status).toBe('unavailable');
    expect(profile.categories).toHaveLength(9);
    expect(profile.overall.level).toBe('critical');
    // Every documented flag still present.
    for (const [categoryId, level] of Object.entries(EDTECH_TUTORING.documentedFlags)) {
      expect(profile.categories.find((c) => c.categoryId === categoryId)?.level).toBe(level);
    }
  });

  it('returns a complete profile when no analysis layer is configured at all', async () => {
    const profile = await createAssessment(
      { answers: EDTECH_TUTORING.answers },
      { store, policy: 'max' },
    );

    expect(profile.analysis.status).toBe('unavailable');
    expect(profile.overall.level).toBe('critical');
  });

  it('scores identically whether analysis succeeds or fails', async () => {
    const succeeding: AnalyzeFn = async () => ({
      status: 'ok',
      provider: 'test',
      model: 'test',
      explanations: [],
      recommendations: [],
    });

    const good = await createAssessment(
      { answers: EDTECH_TUTORING.answers },
      { store, policy: 'max', analyze: succeeding },
    );
    const bad = await createAssessment(
      { answers: EDTECH_TUTORING.answers },
      { store, policy: 'max', analyze: unavailable },
    );

    expect(good.categories.map((c) => c.level)).toEqual(bad.categories.map((c) => c.level));
    expect(good.overall.level).toBe(bad.overall.level);
  });
});

describe('getAssessment', () => {
  it('raises ASSESSMENT_NOT_FOUND for an unknown ID', async () => {
    await expect(getAssessment('asmt_doesnotexist', store)).rejects.toMatchObject({
      code: 'ASSESSMENT_NOT_FOUND',
    });
  });
});

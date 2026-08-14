import { randomUUID } from 'node:crypto';
import { validateAnswers } from '@/lib/framework/schema';
import { FRAMEWORK_VERSION } from '@/lib/framework/version';
import type { AnswerSet } from '@/lib/framework/types';
import { AppError } from '@/lib/http/errors';
import { findInconsistencies } from '@/lib/scoring/consistency';
import { score } from '@/lib/scoring/score';
import type { AggregationPolicy } from '@/lib/scoring/types';
import type { Store } from '@/lib/store/types';
import type { AnalyzeFn, RiskProfile } from './types';

/**
 * Orchestration: validate, score, narrate, persist.
 *
 * The ordering is the design. Scoring completes before the analysis layer is
 * consulted, and the analysis layer receives the finished scores rather than
 * the raw answers alone — so there is no path by which a language model can
 * influence a risk level.
 */

export interface CreateAssessmentInput {
  frameworkVersion?: string;
  platformName?: string | null;
  answers: unknown;
}

export interface CreateAssessmentDeps {
  store: Store;
  policy: AggregationPolicy;
  analyze?: AnalyzeFn;
  /** Injectable for deterministic tests. */
  now?: () => Date;
  newId?: () => string;
}

export function newAssessmentId(): string {
  return `asmt_${randomUUID().replace(/-/g, '')}`;
}

export async function createAssessment(
  input: CreateAssessmentInput,
  deps: CreateAssessmentDeps,
): Promise<RiskProfile> {
  if (input.frameworkVersion && input.frameworkVersion !== FRAMEWORK_VERSION) {
    throw new AppError(
      'FRAMEWORK_VERSION_MISMATCH',
      `This deployment runs framework version ${FRAMEWORK_VERSION}; the request declared ${input.frameworkVersion}.`,
      [{ field: 'frameworkVersion', message: `Expected ${FRAMEWORK_VERSION}` }],
    );
  }

  const validation = validateAnswers(input.answers);
  if (!validation.ok) {
    throw new AppError(
      'VALIDATION_ERROR',
      `${validation.issues.length} answer${validation.issues.length === 1 ? '' : 's'} failed validation.`,
      validation.issues.map((issue) => ({
        field: issue.questionId,
        message: issue.message,
      })),
    );
  }

  const answers: AnswerSet = validation.answers;
  const deterministic = score(answers, deps.policy);

  // The analysis layer is best-effort by construction. Anything it throws is
  // caught here and turned into a degraded result, because a complete
  // deterministic profile is worth more than a failed request.
  let analysis: RiskProfile['analysis'] = {
    status: 'unavailable',
    reason: 'No analysis provider is configured.',
  };

  if (deps.analyze) {
    try {
      analysis = await deps.analyze({
        answers: answers as Record<string, unknown>,
        profile: { overall: deterministic.overall, categories: deterministic.categories },
      });
    } catch (err) {
      console.error('[platformguard] analysis layer failed', err);
      analysis = {
        status: 'unavailable',
        reason: 'The analysis provider could not be reached. Scores are unaffected.',
      };
    }
  }

  const profile: RiskProfile = {
    assessmentId: (deps.newId ?? newAssessmentId)(),
    frameworkVersion: deterministic.frameworkVersion,
    createdAt: (deps.now ?? (() => new Date()))().toISOString(),
    platformName: input.platformName?.trim() || null,
    overall: deterministic.overall,
    categories: deterministic.categories,
    consistencyWarnings: findInconsistencies(answers),
    analysis,
  };

  await deps.store.save(profile);

  return profile;
}

export async function getAssessment(
  assessmentId: string,
  store: Store,
): Promise<RiskProfile> {
  const profile = await store.get(assessmentId);

  if (!profile) {
    throw new AppError(
      'ASSESSMENT_NOT_FOUND',
      'No assessment with that ID. Note that stored assessments are ephemeral and are cleared on redeploy.',
    );
  }

  return profile;
}

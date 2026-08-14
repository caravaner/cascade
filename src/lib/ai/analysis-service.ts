import type { AnalysisResult } from '@/lib/assessment/types';
import { CATEGORY_IDS, type CategoryId } from '@/lib/framework/types';
import type { CategoryScore, OverallRisk } from '@/lib/scoring/types';
import { buildPrompt, flaggedCategories } from './prompt';
import { analysisJsonSchema, analysisSchema, type AnalysisPayload } from './schema';
import { LlmError, type LlmClient } from './types';

/**
 * The domain layer of the analysis pipeline.
 *
 * Everything PlatformGuard-specific lives here and is written once: prompt
 * construction, schema validation, filtering the model's output down to
 * categories that were actually flagged, retry, and degradation. Vendor
 * adapters never see any of it.
 *
 * The invariant this file enforces is that the analysis layer can only ever
 * describe the deterministic profile. It cannot introduce a finding, cannot
 * reference a category that scored Low, and cannot change a level.
 */

export interface AnalysisInput {
  answers: Record<string, unknown>;
  profile: { overall: OverallRisk; categories: CategoryScore[] };
}

export interface AnalysisOptions {
  client: LlmClient;
  timeoutMs: number;
  maxRetries: number;
  maxTokens?: number;
}

const VALID_CATEGORY_IDS = new Set<string>(CATEGORY_IDS);

/**
 * Drops anything the model invented.
 *
 * Two filters: a category ID that does not exist, and a category that scored
 * Low. The second is the one that matters — an explanation attached to a
 * category the rules did not flag would read as a finding, and findings are
 * the rule engine's to make.
 */
function constrainToFlagged(
  payload: AnalysisPayload,
  categories: CategoryScore[],
): AnalysisPayload {
  const permitted = new Set<CategoryId>(flaggedCategories(categories).map((c) => c.categoryId));

  const allowed = (categoryId: string): categoryId is CategoryId =>
    VALID_CATEGORY_IDS.has(categoryId) && permitted.has(categoryId as CategoryId);

  return {
    explanations: payload.explanations.filter((e) => allowed(e.categoryId)),
    recommendations: payload.recommendations.filter((r) => allowed(r.categoryId)),
  };
}

export async function runAnalysisWith(
  input: AnalysisInput,
  options: AnalysisOptions,
): Promise<AnalysisResult> {
  const flagged = flaggedCategories(input.profile.categories);

  // Nothing above Low means nothing to explain. Skipping the call is both
  // cheaper and more honest than asking a model to comment on a clean profile.
  if (flagged.length === 0) {
    return {
      status: 'ok',
      provider: options.client.id,
      model: options.client.model,
      explanations: [],
      recommendations: [],
    };
  }

  const { system, user } = buildPrompt({
    answers: input.answers,
    overall: input.profile.overall,
    categories: input.profile.categories,
  });

  const attempts = Math.max(1, options.maxRetries + 1);
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs);

    try {
      const payload = await options.client.generateJson<AnalysisPayload>({
        system,
        user,
        jsonSchema: analysisJsonSchema,
        zodSchema: analysisSchema,
        maxTokens: options.maxTokens ?? 16_000,
        signal: controller.signal,
      });

      const constrained = constrainToFlagged(payload, input.profile.categories);

      return {
        status: 'ok',
        provider: options.client.id,
        model: options.client.model,
        explanations: constrained.explanations,
        recommendations: constrained.recommendations,
      };
    } catch (err) {
      lastError = err;

      // Only a malformed response is worth trying again. A bad key, a refused
      // request, or an aborted call will fail the same way a second time.
      const retryable = err instanceof LlmError && err.retryable;
      if (!retryable || attempt === attempts) break;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    status: 'unavailable',
    reason: describeFailure(lastError),
  };
}

function describeFailure(err: unknown): string {
  if (err instanceof LlmError) {
    return `${err.message} Risk scores are unaffected.`;
  }
  if (err instanceof Error && err.name === 'AbortError') {
    return 'The analysis provider timed out. Risk scores are unaffected.';
  }
  return 'The analysis provider was unavailable. Risk scores are unaffected.';
}

import { config } from '@/lib/config';
import type { AnalyzeFn } from '@/lib/assessment/types';
import { runAnalysisWith } from './analysis-service';
import { createClient } from './registry';
import type { LlmClient } from './types';

/**
 * The configured analysis entry point.
 *
 * The client is built once per process from `AI_PROVIDER`, `AI_MODEL`,
 * `AI_API_KEY`, and `AI_BASE_URL`. Swapping providers is an environment
 * change: no code path here knows or cares which one it got.
 *
 * A provider that cannot be constructed at all — a missing key, an
 * unreachable configuration — degrades to `analysis.status: "unavailable"`
 * rather than taking down the assessment endpoint with it.
 */

let cached: LlmClient | undefined;
let constructionError: string | undefined;

function client(): LlmClient | undefined {
  if (cached) return cached;
  if (constructionError) return undefined;

  try {
    cached = createClient(config.ai.provider, {
      apiKey: config.ai.apiKey,
      model: config.ai.model,
      baseUrl: config.ai.baseUrl,
    });
    return cached;
  } catch (err) {
    constructionError = err instanceof Error ? err.message : String(err);
    console.error('[platformguard] could not construct analysis provider:', constructionError);
    return undefined;
  }
}

export const runAnalysis: AnalyzeFn = async (input) => {
  const llm = client();

  if (!llm) {
    return {
      status: 'unavailable',
      reason: `The configured analysis provider could not be initialised${
        constructionError ? `: ${constructionError}` : '.'
      } Risk scores are unaffected.`,
    };
  }

  return runAnalysisWith(input, {
    client: llm,
    timeoutMs: config.ai.timeoutMs,
    maxRetries: config.ai.maxRetries,
  });
};

/** Test seam — forces the client to be rebuilt from current config. */
export function resetAnalysisClient(): void {
  cached = undefined;
  constructionError = undefined;
}

export { runAnalysisWith } from './analysis-service';
export { createClient, CLIENT_REGISTRY } from './registry';
export type { LlmClient } from './types';

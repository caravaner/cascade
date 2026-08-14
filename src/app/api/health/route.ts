import { config } from '@/lib/config';
import { FRAMEWORK_VERSION } from '@/lib/framework/version';
import { QUESTIONS } from '@/lib/framework/questions';
import { ok } from '@/lib/http/envelope';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 *
 * Confirms in one request which framework version, analysis provider, and
 * aggregation policy a deployment is actually running — which is also how you
 * verify that an LLM provider swap took effect.
 */
export function GET() {
  return ok({
    status: 'ok' as const,
    frameworkVersion: FRAMEWORK_VERSION,
    questionCount: QUESTIONS.length,
    aiProvider: config.ai.provider,
    aiModel: config.ai.model ?? null,
    aggregationPolicy: config.aggregationPolicy,
  });
}

import { runAnalysis } from '@/lib/ai';
import { config } from '@/lib/config';
import { fail, failFrom, newRequestId, ok } from '@/lib/http/envelope';
import { AppError } from '@/lib/http/errors';
import { checkRateLimit, clientKey } from '@/lib/http/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * POST /api/analyze — internal.
 *
 * Runs the analysis layer in isolation against an already-computed profile.
 * It exists so prompts and adapters can be iterated on without re-running a
 * full assessment. Off by default; enable with ENABLE_ANALYZE_ENDPOINT=true.
 */
export async function POST(request: Request) {
  const requestId = newRequestId();

  if (!config.enableAnalyzeEndpoint) {
    return fail(
      'ENDPOINT_DISABLED',
      'This endpoint is disabled. Set ENABLE_ANALYZE_ENDPOINT=true to enable it.',
      [],
      requestId,
    );
  }

  try {
    const limit = checkRateLimit(clientKey(request), config.rateLimitPerMinute);
    if (!limit.allowed) {
      return fail('RATE_LIMITED', 'Rate limit exceeded.', [], requestId);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError('MALFORMED_JSON', 'Request body is not valid JSON.');
    }

    const { answers, profile } = (body ?? {}) as {
      answers?: Record<string, unknown>;
      profile?: { overall?: unknown; categories?: unknown };
    };

    if (!answers || !profile?.overall || !Array.isArray(profile.categories)) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Body must contain `answers` and a `profile` with `overall` and `categories`.',
      );
    }

    const analysis = await runAnalysis({
      answers,
      // This endpoint trusts its caller: it is internal, disabled by default,
      // and re-deriving a profile here would defeat the purpose of isolating
      // the analysis layer for iteration.
      profile: profile as never,
    });

    return ok(analysis, { requestId });
  } catch (err) {
    return failFrom(err, requestId);
  }
}

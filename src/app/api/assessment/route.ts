import { createAssessment } from '@/lib/assessment/service';
import { config } from '@/lib/config';
import { assertFrameworkIntegrity } from '@/lib/framework/integrity';
import { failFrom, fail, newRequestId, ok } from '@/lib/http/envelope';
import { AppError } from '@/lib/http/errors';
import { checkRateLimit, clientKey } from '@/lib/http/rate-limit';
import { assertRuleIntegrity } from '@/lib/scoring/integrity';
import { store } from '@/lib/store';
import { runAnalysis } from '@/lib/ai';

export const dynamic = 'force-dynamic';

/**
 * POST /api/assessment
 *
 * Answers in, structured risk profile out. Returns 201 with the full profile —
 * including when the analysis layer is unavailable, in which case the profile
 * carries `analysis.status: "unavailable"` and every score intact.
 */
export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    // Fail loudly at request time if the rule set has drifted away from the
    // questionnaire, rather than scoring against rules that cannot fire.
    assertFrameworkIntegrity();
    assertRuleIntegrity();

    const limit = checkRateLimit(clientKey(request), config.rateLimitPerMinute);
    if (!limit.allowed) {
      return fail(
        'RATE_LIMITED',
        `Rate limit exceeded. Try again in ${limit.resetInSeconds} seconds.`,
        [],
        requestId,
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError('MALFORMED_JSON', 'Request body is not valid JSON.');
    }

    if (typeof body !== 'object' || body === null) {
      throw new AppError('VALIDATION_ERROR', 'Request body must be a JSON object.');
    }

    const { frameworkVersion, platformName, answers } = body as {
      frameworkVersion?: string;
      platformName?: string | null;
      answers?: unknown;
    };

    const profile = await createAssessment(
      { frameworkVersion, platformName, answers },
      { store, policy: config.aggregationPolicy, analyze: runAnalysis },
    );

    // Logged shape, never content: an answer set is a description of a
    // platform's weaknesses and does not belong in application logs.
    console.log(
      `[platformguard] assessment ${profile.assessmentId} overall=${profile.overall.level} concentration=${profile.overall.riskConcentration} analysis=${profile.analysis.status} request=${requestId}`,
    );

    return ok(profile, { status: 201, requestId });
  } catch (err) {
    return failFrom(err, requestId);
  }
}

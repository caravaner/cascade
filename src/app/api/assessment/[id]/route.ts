import { getAssessment } from '@/lib/assessment/service';
import { failFrom, newRequestId, ok } from '@/lib/http/envelope';
import { store } from '@/lib/store';

export const dynamic = 'force-dynamic';

/**
 * GET /api/assessment/{id}
 *
 * Retrieves a previously generated profile. The v1 store is in-memory and
 * ephemeral: assessments do not survive a restart or a redeploy, and a 404
 * here is as likely to mean "expired" as "never existed".
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const requestId = newRequestId();

  try {
    const { id } = await context.params;
    const profile = await getAssessment(id, store);
    return ok(profile, { requestId });
  } catch (err) {
    return failFrom(err, requestId);
  }
}

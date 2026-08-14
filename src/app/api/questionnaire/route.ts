import { assertFrameworkIntegrity } from '@/lib/framework/integrity';
import { QUESTIONNAIRE } from '@/lib/framework/questionnaire';
import { failFrom, ok } from '@/lib/http/envelope';

export const dynamic = 'force-static';

/**
 * GET /api/questionnaire
 *
 * The framework's public description: nine categories and every question, with
 * options and help text. The UI renders from this and holds no question
 * definitions of its own.
 */
export function GET() {
  try {
    assertFrameworkIntegrity();
    return ok(QUESTIONNAIRE);
  } catch (err) {
    return failFrom(err);
  }
}

import { parseProfileJson } from '../prompt';
import { LlmError, type GenerateJsonRequest, type LlmClient } from '../types';

/**
 * The stub client — deterministic, offline, no key.
 *
 * It exists for three reasons: the test suite and CI run without spending
 * anything or reaching the network; the app is usable end to end by anyone who
 * clones the repo and runs `npm run dev` with no configuration; and it is the
 * reference implementation for anyone writing a new adapter.
 *
 * It reads the `<profile_json>` block from the user prompt — the same
 * structured input a real model receives — so it stays a genuine `LlmClient`
 * rather than a special case wired into the domain layer.
 */
export class StubClient implements LlmClient {
  readonly id = 'stub';
  readonly model = 'deterministic-stub';

  async generateJson<T>(request: GenerateJsonRequest<T>): Promise<T> {
    const profile = parseProfileJson(request.user);

    const explanations = profile.flagged.map((category) => ({
      categoryId: category.categoryId,
      explanation:
        `${category.name} is rated ${category.level}. ` +
        category.firedRules.map((rule) => rule.rationale).join(' ') +
        ' (Generated without a language model: this deployment is running the stub analysis provider, ' +
        'so the text above is assembled from the rule rationales rather than written for your platform.)',
    }));

    const recommendations = profile.flagged.flatMap((category) =>
      category.firedRules.map((rule) => ({
        categoryId: category.categoryId,
        priority:
          rule.level === 'critical'
            ? ('immediate' as const)
            : rule.level === 'high'
              ? ('near_term' as const)
              : ('monitor' as const),
        action: `Address the condition behind ${rule.ruleId}: ${rule.rationale}`,
      })),
    );

    const parsed = request.zodSchema.safeParse({
      explanations,
      recommendations: recommendations.slice(0, 20),
    });

    if (!parsed.success) {
      throw new LlmError(`Stub produced output failing its own schema: ${parsed.error.message}`, {
        retryable: false,
      });
    }

    return parsed.data;
  }
}

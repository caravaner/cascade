import { describe, expect, it } from 'vitest';
import { runAnalysisWith } from '@/lib/ai/analysis-service';
import { StubClient } from '@/lib/ai/clients/stub';
import { LlmError, type GenerateJsonRequest, type LlmClient } from '@/lib/ai/types';
import { score } from '@/lib/scoring/score';
import { EDTECH_TUTORING } from '../fixtures';
import { BASELINE_ANSWERS } from '../fixtures/baseline';

/**
 * The analysis layer is optional at runtime. These tests hold that line: no
 * failure mode of a third-party API may cost a user their assessment.
 */

const profile = score(EDTECH_TUTORING.answers, 'max');
const input = {
  answers: EDTECH_TUTORING.answers as Record<string, unknown>,
  profile: { overall: profile.overall, categories: profile.categories },
};

function clientThat(behaviour: (req: GenerateJsonRequest<unknown>) => Promise<unknown>): LlmClient {
  return {
    id: 'test',
    model: 'test-model',
    generateJson: behaviour as LlmClient['generateJson'],
  };
}

describe('degradation', () => {
  it('degrades when the provider throws', async () => {
    const result = await runAnalysisWith(input, {
      client: clientThat(async () => {
        throw new Error('connection reset');
      }),
      timeoutMs: 1000,
      maxRetries: 0,
    });

    expect(result.status).toBe('unavailable');
    if (result.status === 'unavailable') {
      expect(result.reason).toContain('Risk scores are unaffected');
    }
  });

  it('degrades when the provider returns output failing validation', async () => {
    const result = await runAnalysisWith(input, {
      client: clientThat(async () => ({ explanations: 'not an array' })),
      timeoutMs: 1000,
      maxRetries: 0,
    });

    expect(result.status).toBe('unavailable');
  });

  it('degrades rather than hanging when the provider never responds', async () => {
    const result = await runAnalysisWith(input, {
      client: clientThat(
        (request) =>
          new Promise((_resolve, reject) => {
            request.signal.addEventListener('abort', () => {
              reject(new LlmError('aborted', { retryable: false }));
            });
          }),
      ),
      timeoutMs: 20,
      maxRetries: 0,
    });

    expect(result.status).toBe('unavailable');
  });

  it('retries a retryable failure and succeeds on the second attempt', async () => {
    let attempts = 0;
    const stub = new StubClient();

    const result = await runAnalysisWith(input, {
      client: clientThat(async (request) => {
        attempts += 1;
        if (attempts === 1) {
          throw new LlmError('malformed json', { retryable: true });
        }
        return stub.generateJson(request as never);
      }),
      timeoutMs: 1000,
      maxRetries: 1,
    });

    expect(attempts).toBe(2);
    expect(result.status).toBe('ok');
  });

  it('does not retry a non-retryable failure', async () => {
    let attempts = 0;

    await runAnalysisWith(input, {
      client: clientThat(async () => {
        attempts += 1;
        throw new LlmError('invalid api key', { retryable: false });
      }),
      timeoutMs: 1000,
      maxRetries: 3,
    });

    expect(attempts).toBe(1);
  });
});

describe('the analysis layer cannot introduce findings', () => {
  it('drops explanations for categories that were not flagged', async () => {
    const result = await runAnalysisWith(input, {
      client: clientThat(async () => ({
        explanations: [
          // `user_base` is Medium in this fixture, so this one survives.
          { categoryId: 'user_base', explanation: 'A legitimate explanation about the user base.' },
          // `deployment_context` is flagged too; `ai_system_profile` is Medium.
          // A Low category must not appear, whatever the model says.
          {
            categoryId: 'potential_harms',
            explanation: 'This category was flagged, so it is allowed through.',
          },
        ],
        recommendations: [],
      })),
      timeoutMs: 1000,
      maxRetries: 0,
    });

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;

    const flagged = new Set(
      profile.categories.filter((c) => c.level !== 'low').map((c) => c.categoryId),
    );
    for (const explanation of result.explanations) {
      expect(flagged.has(explanation.categoryId)).toBe(true);
    }
  });

  it('drops entries naming a category that does not exist', async () => {
    const result = await runAnalysisWith(input, {
      client: clientThat(async () => ({
        explanations: [],
        recommendations: [
          {
            categoryId: 'safeguards',
            priority: 'immediate',
            action: 'Introduce content boundaries for minor users.',
          },
        ],
      })),
      timeoutMs: 1000,
      maxRetries: 0,
    });

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.recommendations).toHaveLength(1);
  });

  it('skips the provider entirely when nothing was flagged', async () => {
    const clean = score(BASELINE_ANSWERS, 'max');
    let called = false;

    const result = await runAnalysisWith(
      {
        answers: BASELINE_ANSWERS as Record<string, unknown>,
        profile: { overall: clean.overall, categories: clean.categories },
      },
      {
        client: clientThat(async () => {
          called = true;
          return { explanations: [], recommendations: [] };
        }),
        timeoutMs: 1000,
        maxRetries: 0,
      },
    );

    expect(called).toBe(false);
    expect(result.status).toBe('ok');
  });
});

describe('stub client', () => {
  it('produces schema-valid output with no network and no key', async () => {
    const result = await runAnalysisWith(input, {
      client: new StubClient(),
      timeoutMs: 1000,
      maxRetries: 0,
    });

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;

    expect(result.provider).toBe('stub');
    expect(result.explanations.length).toBeGreaterThan(0);
    expect(result.recommendations.length).toBeGreaterThan(0);
    // It says so, rather than passing itself off as model-written analysis.
    expect(result.explanations[0]!.explanation).toContain('stub analysis provider');
  });
});

import { describe, expect, it } from 'vitest';
import { StubClient } from '@/lib/ai/clients/stub';
import { OpenAiCompatibleClient } from '@/lib/ai/clients/openai-compatible';
import { buildPrompt } from '@/lib/ai/prompt';
import { analysisJsonSchema, analysisSchema } from '@/lib/ai/schema';
import { LlmError, type LlmClient } from '@/lib/ai/types';
import { score } from '@/lib/scoring/score';
import { EDTECH_TUTORING } from '../fixtures';

/**
 * The `LlmClient` conformance suite.
 *
 * Any registered client must pass this. It is the definition of "done" for a
 * new provider — not a code-review opinion. Clients needing a live key are
 * exercised against a stubbed transport so the suite stays runnable in CI with
 * no credentials and no network.
 */

const profile = score(EDTECH_TUTORING.answers, 'max');
const { system, user } = buildPrompt({
  answers: EDTECH_TUTORING.answers as Record<string, unknown>,
  overall: profile.overall,
  categories: profile.categories,
});

function request(signal: AbortSignal) {
  return {
    system,
    user,
    jsonSchema: analysisJsonSchema,
    zodSchema: analysisSchema,
    maxTokens: 4000,
    signal,
  };
}

function conformanceSuite(name: string, makeClient: () => LlmClient) {
  describe(`LlmClient contract — ${name}`, () => {
    it('declares an id and a resolved model', () => {
      const client = makeClient();
      expect(client.id).toBeTruthy();
      expect(client.model).toBeTruthy();
    });

    it('returns output conforming to the supplied schema', async () => {
      const client = makeClient();
      const result = await client.generateJson(request(new AbortController().signal));
      expect(analysisSchema.safeParse(result).success).toBe(true);
    });

    it('does not mutate the deterministic profile', async () => {
      const client = makeClient();
      const before = JSON.stringify(profile);
      await client.generateJson(request(new AbortController().signal));
      expect(JSON.stringify(profile)).toBe(before);
    });
  });
}

conformanceSuite('stub', () => new StubClient());

conformanceSuite('openai-compatible', () => {
  // A stubbed transport standing in for any OpenAI-shaped server. The point of
  // the suite is the adapter's contract, not the vendor's uptime.
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                explanations: [
                  {
                    categoryId: 'safeguards',
                    explanation:
                      'No content boundaries exist in a product used exclusively by children.',
                  },
                ],
                recommendations: [
                  {
                    categoryId: 'safeguards',
                    priority: 'immediate',
                    action: 'Introduce topic and content boundary controls for minor users.',
                  },
                ],
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )) as typeof fetch;

  const client = new OpenAiCompatibleClient({ apiKey: 'test-key' });
  // Restore on the next tick so the suite does not leak a patched global.
  queueMicrotask(() => {
    globalThis.fetch = original;
  });
  return client;
});

describe('openai-compatible adapter specifics', () => {
  const original = globalThis.fetch;

  function withFetch(impl: typeof fetch, fn: () => Promise<void>) {
    globalThis.fetch = impl;
    return fn().finally(() => {
      globalThis.fetch = original;
    });
  }

  it('treats a 429 as retryable and a 400 as not', async () => {
    await withFetch(
      (async () => new Response('rate limited', { status: 429 })) as typeof fetch,
      async () => {
        const client = new OpenAiCompatibleClient({ apiKey: 'k' });
        await expect(
          client.generateJson(request(new AbortController().signal)),
        ).rejects.toMatchObject({ retryable: true });
      },
    );

    await withFetch(
      (async () => new Response('bad request', { status: 400 })) as typeof fetch,
      async () => {
        const client = new OpenAiCompatibleClient({ apiKey: 'k' });
        await expect(
          client.generateJson(request(new AbortController().signal)),
        ).rejects.toMatchObject({ retryable: false });
      },
    );
  });

  it('recovers JSON wrapped in a fenced code block', async () => {
    const payload = { explanations: [], recommendations: [] };
    await withFetch(
      (async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: '```json\n' + JSON.stringify(payload) + '\n```' } }],
          }),
          { status: 200 },
        )) as typeof fetch,
      async () => {
        const client = new OpenAiCompatibleClient({ apiKey: 'k' });
        const result = await client.generateJson(request(new AbortController().signal));
        expect(result).toEqual(payload);
      },
    );
  });

  it('raises a typed validation error rather than throwing raw', async () => {
    await withFetch(
      (async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: 'not json at all' } }] }), {
          status: 200,
        })) as typeof fetch,
      async () => {
        const client = new OpenAiCompatibleClient({ apiKey: 'k' });
        await expect(
          client.generateJson(request(new AbortController().signal)),
        ).rejects.toBeInstanceOf(LlmError);
      },
    );
  });

  it('sends no Authorization header when no key is configured', async () => {
    let seenAuth: string | null = 'unset';
    await withFetch(
      (async (_url: string | URL | Request, init?: RequestInit) => {
        seenAuth = new Headers(init?.headers).get('authorization');
        return new Response(
          JSON.stringify({
            choices: [
              { message: { content: JSON.stringify({ explanations: [], recommendations: [] }) } },
            ],
          }),
          { status: 200 },
        );
      }) as typeof fetch,
      async () => {
        // The local-Ollama case: a base URL and no credentials.
        const client = new OpenAiCompatibleClient({ baseUrl: 'http://localhost:11434/v1' });
        await client.generateJson(request(new AbortController().signal));
      },
    );
    expect(seenAuth).toBeNull();
  });
});

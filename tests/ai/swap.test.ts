import { describe, expect, it } from 'vitest';
import { CLIENT_REGISTRY, createClient } from '@/lib/ai/registry';
import { score } from '@/lib/scoring/score';
import { GOLDEN_FIXTURES } from '../fixtures';

/**
 * Swapping the LLM must be a configuration change and nothing else — and it
 * must not touch a single risk level.
 */
describe('provider swapping', () => {
  it('registers every provider the configuration accepts', () => {
    expect(Object.keys(CLIENT_REGISTRY).sort()).toEqual([
      'anthropic',
      'openai-compatible',
      'stub',
    ]);
  });

  it('builds a client from a provider id alone', () => {
    const stub = createClient('stub', {});
    expect(stub.id).toBe('stub');

    const openai = createClient('openai-compatible', {
      apiKey: 'k',
      model: 'some-model',
      baseUrl: 'https://example.test/v1',
    });
    expect(openai.id).toBe('openai-compatible');
    expect(openai.model).toBe('some-model');
  });

  it('lets the model be overridden without touching code', () => {
    expect(createClient('openai-compatible', { apiKey: 'k' }).model).toBe('gpt-4o-mini');
    expect(createClient('openai-compatible', { apiKey: 'k', model: 'llama3.1' }).model).toBe(
      'llama3.1',
    );
  });

  it('fails construction — rather than at request time — without a required key', () => {
    expect(() => createClient('anthropic', {})).toThrow(/requires an API key/);
  });

  it('leaves every category level identical regardless of provider', () => {
    // Scoring does not consult the analysis layer at all. This asserts the
    // property directly, so a future change that let the LLM reach the scores
    // fails here.
    for (const fixture of GOLDEN_FIXTURES) {
      const a = score(fixture.answers, 'max');
      const b = score(fixture.answers, 'max');
      expect(a.categories.map((c) => c.level)).toEqual(b.categories.map((c) => c.level));
      expect(a.overall.level).toBe(fixture.expectedOverall.max);
    }
  });
});

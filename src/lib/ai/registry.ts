import type { AiProviderId } from '@/lib/config';
import { AnthropicClient } from './clients/anthropic';
import { OpenAiCompatibleClient } from './clients/openai-compatible';
import { StubClient } from './clients/stub';
import type { LlmClient, LlmClientOptions } from './types';

/**
 * Provider id → factory.
 *
 * This map is the whole of what a new provider adds to the system. Write an
 * adapter implementing `LlmClient`, add one line here, and it is selectable by
 * environment variable — no domain code, no prompt, and no test is touched.
 */
export const CLIENT_REGISTRY: Record<AiProviderId, (options: LlmClientOptions) => LlmClient> = {
  stub: () => new StubClient(),
  anthropic: (options) => new AnthropicClient(options),
  'openai-compatible': (options) => new OpenAiCompatibleClient(options),
};

export function createClient(provider: AiProviderId, options: LlmClientOptions): LlmClient {
  const factory = CLIENT_REGISTRY[provider];

  if (!factory) {
    throw new Error(
      `Unknown AI provider "${provider}". Valid values: ${Object.keys(CLIENT_REGISTRY).join(', ')}`,
    );
  }

  return factory(options);
}

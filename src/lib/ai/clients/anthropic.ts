import Anthropic from '@anthropic-ai/sdk';
import { LlmError, type GenerateJsonRequest, type LlmClient, type LlmClientOptions } from '../types';

/**
 * Claude, via the official SDK.
 *
 * Structured output uses the Messages API's native `output_config.format` with
 * the same JSON Schema the other adapters send, so the response is constrained
 * at the API level rather than by asking politely in the prompt. The SDK's Zod
 * helper is deliberately not used: it would pin this file to a Zod major
 * version, and the schema is validated here anyway.
 *
 * Note the absence of `temperature`. Current Claude models reject sampling
 * parameters outright; steering belongs in the prompt.
 */

const DEFAULT_MODEL = 'claude-opus-5';

export class AnthropicClient implements LlmClient {
  readonly id = 'anthropic';
  readonly model: string;

  private readonly client: Anthropic;

  constructor(options: LlmClientOptions) {
    if (!options.apiKey) {
      throw new LlmError('The anthropic provider requires an API key.', { retryable: false });
    }

    this.model = options.model ?? DEFAULT_MODEL;
    this.client = new Anthropic({
      apiKey: options.apiKey,
      ...(options.baseUrl ? { baseURL: options.baseUrl } : {}),
    });
  }

  async generateJson<T>(request: GenerateJsonRequest<T>): Promise<T> {
    let response: Anthropic.Message;

    try {
      response = await this.client.messages.create(
        {
          model: this.model,
          max_tokens: request.maxTokens,
          system: request.system,
          messages: [{ role: 'user', content: request.user }],
          output_config: {
            format: {
              type: 'json_schema',
              schema: request.jsonSchema,
            },
            effort: 'medium',
          },
        },
        { signal: request.signal },
      );
    } catch (err) {
      throw new LlmError(`Anthropic request failed: ${errorMessage(err)}`, {
        retryable: false,
        cause: err,
      });
    }

    // Safety classifiers can decline a request; that arrives as a normal 200
    // with an empty content array, so `stop_reason` has to be checked before
    // the response is read.
    if (response.stop_reason === 'refusal') {
      throw new LlmError('Anthropic declined to analyse this assessment.', { retryable: false });
    }

    if (response.stop_reason === 'max_tokens') {
      throw new LlmError('Anthropic response was truncated before completing the JSON.', {
        retryable: true,
      });
    }

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('');

    if (!text.trim()) {
      throw new LlmError('Anthropic returned no text content.', { retryable: true });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      throw new LlmError('Anthropic returned content that was not valid JSON.', {
        retryable: true,
        cause: err,
      });
    }

    const validated = request.zodSchema.safeParse(parsed);
    if (!validated.success) {
      throw new LlmError(`Anthropic output failed schema validation: ${validated.error.message}`, {
        retryable: true,
      });
    }

    return validated.data;
  }
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

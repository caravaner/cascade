import { LlmError, type GenerateJsonRequest, type LlmClient, type LlmClientOptions } from '../types';

/**
 * Any OpenAI chat-completions endpoint.
 *
 * Because that request shape is the de facto standard, one adapter plus a base
 * URL reaches OpenAI, OpenRouter, Groq, Together, Fireworks, Azure OpenAI, and
 * a local Ollama or vLLM server. Two adapters cover most of the ecosystem
 * rather than seven.
 *
 * Structured output is requested via `response_format: json_schema`. Servers
 * that ignore it — several local runtimes do — still usually return JSON in
 * the message body, so the response is brace-extracted before validation. The
 * Zod schema is what decides whether the result is usable either way.
 */

const DEFAULT_MODEL = 'gpt-4o-mini';
const DEFAULT_BASE_URL = 'https://api.openai.com/v1';

interface ChatCompletionResponse {
  choices?: Array<{
    message?: { content?: string | null };
    finish_reason?: string;
  }>;
  error?: { message?: string };
}

export class OpenAiCompatibleClient implements LlmClient {
  readonly id = 'openai-compatible';
  readonly model: string;

  private readonly baseUrl: string;
  private readonly apiKey?: string;

  constructor(options: LlmClientOptions) {
    this.model = options.model ?? DEFAULT_MODEL;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    // A key is optional: a local Ollama or vLLM server does not need one.
    this.apiKey = options.apiKey;
  }

  async generateJson<T>(request: GenerateJsonRequest<T>): Promise<T> {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (this.apiKey) headers.authorization = `Bearer ${this.apiKey}`;

    let response: Response;

    try {
      response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        signal: request.signal,
        body: JSON.stringify({
          model: this.model,
          max_tokens: request.maxTokens,
          messages: [
            { role: 'system', content: request.system },
            { role: 'user', content: request.user },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'risk_analysis',
              strict: true,
              schema: request.jsonSchema,
            },
          },
        }),
      });
    } catch (err) {
      throw new LlmError(`Request to ${this.baseUrl} failed: ${errorMessage(err)}`, {
        retryable: false,
        cause: err,
      });
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new LlmError(
        `Provider returned ${response.status}: ${detail.slice(0, 200)}`,
        // 429 and 5xx are worth one more attempt; a 4xx is a configuration problem.
        { retryable: response.status === 429 || response.status >= 500 },
      );
    }

    let body: ChatCompletionResponse;
    try {
      body = (await response.json()) as ChatCompletionResponse;
    } catch (err) {
      throw new LlmError('Provider returned a non-JSON body.', { retryable: true, cause: err });
    }

    const content = body.choices?.[0]?.message?.content;
    if (!content) {
      throw new LlmError(body.error?.message ?? 'Provider returned an empty message.', {
        retryable: true,
      });
    }

    const parsed = request.zodSchema.safeParse(extractJson(content));
    if (!parsed.success) {
      throw new LlmError(`Provider output failed schema validation: ${parsed.error.message}`, {
        retryable: true,
      });
    }

    return parsed.data;
  }
}

/**
 * Tolerates a model that wraps its JSON in prose or a fenced code block, which
 * happens on servers that do not enforce `response_format`.
 */
function extractJson(content: string): unknown {
  const trimmed = content.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    // fall through to extraction
  }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced?.[1] ?? trimmed.slice(trimmed.indexOf('{'), trimmed.lastIndexOf('}') + 1);

  try {
    return JSON.parse(candidate);
  } catch {
    return undefined;
  }
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

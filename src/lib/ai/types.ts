import type { ZodType } from 'zod';

/**
 * The vendor seam.
 *
 * This is the only interface a new LLM provider implements, and it is
 * deliberately ignorant of PlatformGuard: it knows nothing about risk
 * categories, rules, or recommendations. It answers one question — given a
 * system prompt, a user prompt, and a schema, return conforming JSON.
 *
 * Everything domain-specific (prompt construction, validation, filtering,
 * retry, degradation) lives one level up in `analysis-service.ts` and is
 * written once. Adding a provider is one file here plus one line in the
 * registry; no domain code moves.
 */
export interface LlmClient {
  readonly id: string;
  /** The resolved model identifier, surfaced by /api/health and in the profile. */
  readonly model: string;
  generateJson<T>(request: GenerateJsonRequest<T>): Promise<T>;
}

export interface GenerateJsonRequest<T> {
  system: string;
  user: string;
  /**
   * JSON Schema describing the expected output. Adapters translate this into
   * whatever structured-output mechanism their vendor offers.
   */
  jsonSchema: Record<string, unknown>;
  /** Authoritative validation, regardless of which mechanism produced the text. */
  zodSchema: ZodType<T>;
  maxTokens: number;
  signal: AbortSignal;
}

/**
 * Thrown by adapters. `retryable` distinguishes a malformed response — worth
 * one more attempt — from a transport or auth failure, which is not.
 */
export class LlmError extends Error {
  readonly retryable: boolean;

  constructor(message: string, options: { retryable: boolean; cause?: unknown }) {
    super(message, { cause: options.cause });
    this.name = 'LlmError';
    this.retryable = options.retryable;
  }
}

export interface LlmClientOptions {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
}

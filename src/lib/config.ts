import { z } from 'zod';

/**
 * All environment parsing happens here, once, at module load.
 *
 * `process.env` is not read anywhere else in the codebase. A misconfigured
 * deployment fails at boot with a message naming the valid values, rather than
 * at the first request with a stack trace.
 */

const AI_PROVIDER_IDS = ['anthropic', 'openai-compatible', 'stub'] as const;
export type AiProviderId = (typeof AI_PROVIDER_IDS)[number];

const AGGREGATION_POLICIES = ['max', 'weighted'] as const;
export type AggregationPolicy = (typeof AGGREGATION_POLICIES)[number];

function bool(defaultValue: boolean) {
  return z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? defaultValue : v === 'true'));
}

function int(defaultValue: number) {
  return z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? defaultValue : Number(v)))
    .pipe(z.number().int().positive());
}

const envSchema = z.object({
  AI_PROVIDER: z
    .enum(AI_PROVIDER_IDS)
    .optional()
    .catch(undefined),
  AI_MODEL: z.string().optional(),
  AI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().optional(),
  AI_TIMEOUT_MS: int(10_000),
  AI_MAX_RETRIES: int(1),
  RISK_AGGREGATION_POLICY: z.enum(AGGREGATION_POLICIES).optional().catch(undefined),
  ENABLE_ANALYZE_ENDPOINT: bool(false),
  RATE_LIMIT_PER_MINUTE: int(30),
});

export interface AppConfig {
  ai: {
    provider: AiProviderId;
    model?: string;
    apiKey?: string;
    baseUrl?: string;
    timeoutMs: number;
    maxRetries: number;
  };
  aggregationPolicy: AggregationPolicy;
  enableAnalyzeEndpoint: boolean;
  rateLimitPerMinute: number;
}

function emptyToUndefined(value: string | undefined): string | undefined {
  return value === undefined || value.trim() === '' ? undefined : value;
}

function loadConfig(): AppConfig {
  const raw = envSchema.parse(process.env);

  const apiKey =
    emptyToUndefined(raw.AI_API_KEY) ??
    emptyToUndefined(raw.ANTHROPIC_API_KEY) ??
    emptyToUndefined(raw.OPENAI_API_KEY);

  const declaredProvider = raw.AI_PROVIDER;

  if (process.env.AI_PROVIDER && !declaredProvider) {
    throw new Error(
      `Invalid AI_PROVIDER "${process.env.AI_PROVIDER}". Valid values: ${AI_PROVIDER_IDS.join(', ')}`,
    );
  }

  // With no key configured there is nothing an upstream provider could do, so
  // fall back to the stub rather than failing every request at call time.
  const provider: AiProviderId = declaredProvider ?? (apiKey ? 'anthropic' : 'stub');

  if (provider !== 'stub' && !apiKey && provider === 'anthropic') {
    throw new Error(
      'AI_PROVIDER=anthropic requires AI_API_KEY (or ANTHROPIC_API_KEY). Set AI_PROVIDER=stub to run without an LLM.',
    );
  }

  if (process.env.RISK_AGGREGATION_POLICY && !raw.RISK_AGGREGATION_POLICY) {
    throw new Error(
      `Invalid RISK_AGGREGATION_POLICY "${process.env.RISK_AGGREGATION_POLICY}". Valid values: ${AGGREGATION_POLICIES.join(', ')}`,
    );
  }

  return {
    ai: {
      provider,
      model: emptyToUndefined(raw.AI_MODEL),
      apiKey,
      baseUrl: emptyToUndefined(raw.AI_BASE_URL),
      timeoutMs: raw.AI_TIMEOUT_MS,
      maxRetries: raw.AI_MAX_RETRIES,
    },
    aggregationPolicy: raw.RISK_AGGREGATION_POLICY ?? 'max',
    enableAnalyzeEndpoint: raw.ENABLE_ANALYZE_ENDPOINT,
    rateLimitPerMinute: raw.RATE_LIMIT_PER_MINUTE,
  };
}

export const config: AppConfig = loadConfig();

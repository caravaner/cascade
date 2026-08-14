import { z } from 'zod';
import { CATEGORY_IDS } from '@/lib/framework/types';

/**
 * The shape the analysis layer is allowed to return.
 *
 * The Zod schema is authoritative — whatever structured-output mechanism a
 * vendor offers, the response is validated against this before it is trusted.
 * The JSON Schema below mirrors it for adapters that need to send a schema
 * over the wire; it is hand-written rather than generated to avoid a
 * conversion dependency for one small, stable object.
 */

export const analysisSchema = z.object({
  explanations: z
    .array(
      z.object({
        categoryId: z.enum(CATEGORY_IDS),
        explanation: z.string().min(20).max(1200),
      }),
    )
    .max(9),
  recommendations: z
    .array(
      z.object({
        categoryId: z.enum(CATEGORY_IDS),
        priority: z.enum(['immediate', 'near_term', 'monitor']),
        action: z.string().min(10).max(600),
      }),
    )
    .max(20),
});

export type AnalysisPayload = z.infer<typeof analysisSchema>;

export const analysisJsonSchema: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['explanations', 'recommendations'],
  properties: {
    explanations: {
      type: 'array',
      maxItems: 9,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['categoryId', 'explanation'],
        properties: {
          categoryId: { type: 'string', enum: [...CATEGORY_IDS] },
          explanation: {
            type: 'string',
            description:
              'Plain-language explanation of why this category was flagged, referencing the platform’s own answers.',
          },
        },
      },
    },
    recommendations: {
      type: 'array',
      maxItems: 20,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['categoryId', 'priority', 'action'],
        properties: {
          categoryId: { type: 'string', enum: [...CATEGORY_IDS] },
          priority: { type: 'string', enum: ['immediate', 'near_term', 'monitor'] },
          action: {
            type: 'string',
            description: 'A specific, actionable next step grounded in the answers given.',
          },
        },
      },
    },
  },
};

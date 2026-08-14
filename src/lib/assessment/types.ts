import type { CategoryId } from '@/lib/framework/types';
import type { ConsistencyWarning } from '@/lib/scoring/consistency';
import type { CategoryScore, OverallRisk } from '@/lib/scoring/types';

/**
 * The public risk profile: deterministic scores plus whatever prose the
 * analysis layer managed to produce.
 */

export interface CategoryExplanation {
  categoryId: CategoryId;
  explanation: string;
}

export type RecommendationPriority = 'immediate' | 'near_term' | 'monitor';

export interface Recommendation {
  categoryId: CategoryId;
  priority: RecommendationPriority;
  action: string;
}

/**
 * The analysis layer is allowed to be absent. `unavailable` is a normal
 * outcome, returned with HTTP 200 alongside a complete deterministic profile —
 * a missing API key, a timeout, or a malformed model response must never cost
 * the user their assessment.
 */
export type AnalysisResult =
  | {
      status: 'ok';
      provider: string;
      model: string;
      explanations: CategoryExplanation[];
      recommendations: Recommendation[];
    }
  | { status: 'unavailable'; reason: string };

export interface RiskProfile {
  assessmentId: string;
  frameworkVersion: string;
  createdAt: string;
  platformName: string | null;
  overall: OverallRisk;
  categories: CategoryScore[];
  /**
   * Pairs of answers that cannot both be true. Reported, never scored — the
   * right response to a contradiction is to correct the answer, not to be
   * rated on it.
   */
  consistencyWarnings: ConsistencyWarning[];
  analysis: AnalysisResult;
}

/** The function shape the assessment service depends on for its prose. */
export type AnalyzeFn = (input: {
  answers: Record<string, unknown>;
  profile: { overall: OverallRisk; categories: CategoryScore[] };
}) => Promise<AnalysisResult>;

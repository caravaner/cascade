import type { RiskProfile } from '@/lib/assessment/types';

/**
 * Persistence, behind an interface.
 *
 * v1 ships an in-memory implementation and nothing else. The interface exists
 * so that `GET /api/assessment/{id}` is real from day one and so swapping in
 * SQLite or Postgres later touches one file rather than the API layer.
 */
export interface Store {
  readonly kind: string;
  save(profile: RiskProfile): Promise<void>;
  get(assessmentId: string): Promise<RiskProfile | undefined>;
  /** Best-effort count, for diagnostics. */
  size(): Promise<number>;
}

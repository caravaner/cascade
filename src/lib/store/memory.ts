import type { RiskProfile } from '@/lib/assessment/types';
import type { Store } from './types';

interface Entry {
  profile: RiskProfile;
  expiresAt: number;
}

/**
 * An in-memory store with a bounded lifetime and a bounded size.
 *
 * Deliberately ephemeral: profiles are lost on restart and on redeploy, and
 * the API documents that. The bounds matter more than the persistence — an
 * unbounded map behind a public POST endpoint is a memory leak with a URL.
 */
export class MemoryStore implements Store {
  readonly kind = 'memory';

  private readonly entries = new Map<string, Entry>();

  constructor(
    private readonly ttlMs: number = 24 * 60 * 60 * 1000,
    private readonly maxEntries: number = 1000,
  ) {}

  async save(profile: RiskProfile): Promise<void> {
    this.evictExpired();

    if (this.entries.size >= this.maxEntries) {
      // Map preserves insertion order, so the first key is the oldest.
      const oldest = this.entries.keys().next();
      if (!oldest.done) this.entries.delete(oldest.value);
    }

    this.entries.set(profile.assessmentId, {
      profile,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  async get(assessmentId: string): Promise<RiskProfile | undefined> {
    const entry = this.entries.get(assessmentId);
    if (!entry) return undefined;

    if (entry.expiresAt <= Date.now()) {
      this.entries.delete(assessmentId);
      return undefined;
    }

    return entry.profile;
  }

  async size(): Promise<number> {
    this.evictExpired();
    return this.entries.size;
  }

  private evictExpired(): void {
    const now = Date.now();
    for (const [id, entry] of this.entries) {
      if (entry.expiresAt <= now) this.entries.delete(id);
    }
  }
}

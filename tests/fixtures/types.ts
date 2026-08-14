import type { AnswerSet, CategoryId } from '@/lib/framework/types';
import type { RiskLevel } from '@/lib/scoring/types';

/**
 * A golden fixture is one scenario from the PlatformGuard use case document,
 * expressed as an answer set plus the category flags that document states.
 *
 * `documentedFlags` holds only the categories the use case document explicitly
 * calls out. It never claims the other categories are Low — the document
 * highlights findings rather than enumerating a full profile — so the tests
 * assert these exactly and record the rest.
 */
export interface GoldenFixture {
  slug: string;
  title: string;
  /** Verbatim context from the use case document, for anyone reading the test. */
  context: string;
  answers: AnswerSet;
  documentedFlags: Partial<Record<CategoryId, RiskLevel>>;
  /** The overall level the use case document states, in prose. */
  documentedOverall: string;
  /** What each policy actually produces. Divergences are noted, not hidden. */
  expectedOverall: Record<'max' | 'weighted', RiskLevel>;
  notes?: string;
}

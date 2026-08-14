import { CATEGORY_BY_ID } from '@/lib/framework/categories';
import type { CategoryExplanation } from '@/lib/assessment/types';
import type { CategoryScore } from '@/lib/scoring/types';
import { RiskBadge } from '@/components/ui/Badge';
import { EvidenceTrail } from './EvidenceTrail';

export function CategoryBreakdown({
  categories,
  explanations,
}: {
  categories: CategoryScore[];
  explanations: CategoryExplanation[];
}) {
  const explanationFor = new Map(explanations.map((e) => [e.categoryId, e.explanation]));

  return (
    <div className="space-y-3">
      {categories.map((category) => {
        const meta = CATEGORY_BY_ID.get(category.categoryId);
        const explanation = explanationFor.get(category.categoryId);
        const isQuiet = category.level === 'low';

        return (
          <details
            key={category.categoryId}
            className="group rounded-xl border border-surface-border bg-surface"
            // Findings open by default; clean categories stay collapsed so the
            // page leads with what needs attention.
            open={!isQuiet}
          >
            <summary className="flex cursor-pointer items-center gap-3 p-5">
              <span className="flex-1 font-medium text-ink">
                {meta?.name ?? category.categoryId}
              </span>
              <RiskBadge level={category.level} />
              <span
                className="text-ink-faint transition-transform group-open:rotate-90"
                aria-hidden="true"
              >
                ›
              </span>
            </summary>

            <div className="border-t border-surface-border px-5 pb-5 pt-4">
              <p className="text-sm leading-relaxed text-ink-muted">{meta?.description}</p>

              {explanation && (
                <div className="mt-4 rounded-lg border border-surface-border bg-surface-sunken p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                    Analysis
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">{explanation}</p>
                </div>
              )}

              <div className="mt-5">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-ink-faint">
                  Why this rating
                </p>
                <EvidenceTrail rules={category.triggeredRules} />
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}

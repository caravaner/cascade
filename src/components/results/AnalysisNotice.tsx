import type { AnalysisResult } from '@/lib/assessment/types';
import type { ConsistencyWarning } from '@/lib/scoring/consistency';
import { QUESTION_BY_ID } from '@/lib/framework/questions';

/**
 * Two notices that both exist to keep the results page honest about itself:
 * one when the prose was not written by a model, and one when the answers
 * contradict each other.
 */

export function AnalysisNotice({ analysis }: { analysis: AnalysisResult }) {
  if (analysis.status === 'ok') {
    if (analysis.provider !== 'stub') return null;

    return (
      <div className="rounded-lg border border-surface-border bg-surface-sunken px-4 py-3 text-sm text-ink-muted">
        <strong className="font-medium text-ink">No language model configured.</strong> The risk
        scores below are complete and unaffected — they never involve a model. The explanatory text
        is assembled from rule rationales rather than written for your platform. Set{' '}
        <code className="rounded bg-surface px-1 py-0.5 text-xs">AI_PROVIDER</code> and{' '}
        <code className="rounded bg-surface px-1 py-0.5 text-xs">AI_API_KEY</code> for written
        analysis.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-risk-medium/25 bg-risk-medium/10 px-4 py-3 text-sm text-ink">
      <strong className="font-medium">Analysis unavailable.</strong> {analysis.reason} The risk
      scores below are complete: they are produced by the rule engine and do not depend on the
      analysis provider.
    </div>
  );
}

export function ConsistencyNotice({ warnings }: { warnings: ConsistencyWarning[] }) {
  if (warnings.length === 0) return null;

  return (
    <div className="rounded-xl border border-surface-border bg-surface p-6">
      <h2 className="text-base font-semibold text-ink">Answers worth revisiting</h2>
      <p className="mt-1 text-sm text-ink-muted">
        These pairs of answers cannot both be true. They do not affect any score — but the profile
        below is only as good as the answers it was given.
      </p>

      <ul className="mt-4 space-y-3">
        {warnings.map((warning) => (
          <li key={warning.checkId} className="rounded-lg bg-surface-sunken p-4">
            <p className="text-sm leading-relaxed text-ink">{warning.message}</p>
            <p className="mt-2 text-xs text-ink-faint">
              {warning.questionIds
                .map((id) => QUESTION_BY_ID.get(id)?.prompt ?? id)
                .join('  ·  ')}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

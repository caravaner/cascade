import { QUESTION_BY_ID } from '@/lib/framework/questions';
import type { AnswerValue } from '@/lib/framework/types';
import type { TriggeredRule } from '@/lib/scoring/types';
import { RiskBadge } from '@/components/ui/Badge';

/**
 * The audit trail.
 *
 * This component is the concrete form of the framework's central claim: that
 * any rating can be traced back to specific rules and the specific answers
 * that satisfied them. Without it, "explainable" would be a word in a white
 * paper rather than a property of the tool.
 */

function formatAnswer(questionId: string, answer: AnswerValue): string {
  const question = QUESTION_BY_ID.get(questionId);

  if (typeof answer === 'boolean') return answer ? 'Yes' : 'No';

  if (question?.options) {
    const values = Array.isArray(answer) ? answer : [answer];
    return values
      .map((v) => question.options?.find((o) => o.value === v)?.label ?? String(v))
      .join(', ');
  }

  return Array.isArray(answer) ? answer.join(', ') : String(answer);
}

export function EvidenceTrail({ rules }: { rules: TriggeredRule[] }) {
  if (rules.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        No rule fired against this category.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {rules.map((rule) => (
        <li key={rule.ruleId} className="rounded-lg bg-surface-sunken p-4">
          <div className="flex items-center gap-2">
            <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-ink-muted">
              {rule.ruleId}
            </code>
            <RiskBadge level={rule.level} />
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-ink">{rule.rationale}</p>

          <div className="mt-3 border-t border-surface-border pt-3">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              Because you answered
            </p>
            <dl className="mt-2 space-y-1.5">
              {rule.evidence.map((item) => (
                <div key={item.questionId} className="text-sm">
                  <dt className="text-ink-muted">
                    {QUESTION_BY_ID.get(item.questionId)?.prompt ?? item.questionId}
                  </dt>
                  <dd className="font-medium text-ink">
                    {formatAnswer(item.questionId, item.answer)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </li>
      ))}
    </ol>
  );
}

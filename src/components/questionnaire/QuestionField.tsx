'use client';

import type { AnswerValue, Question } from '@/lib/framework/types';

/**
 * Renders one question from its definition.
 *
 * The switch is on `question.type`, which comes from the API. This component
 * has no knowledge of any specific question — adding a question to the
 * framework requires no change here.
 */
export function QuestionField({
  question,
  value,
  onChange,
  error,
}: {
  question: Question;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  error?: string;
}) {
  const describedBy = [
    question.helpText ? `${question.id}-help` : null,
    error ? `${question.id}-error` : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <fieldset className="border-0 p-0">
      <legend className="text-base font-medium text-ink">
        {question.prompt}
        {question.required && (
          <span className="ml-1 text-ink-faint" aria-hidden="true">
            *
          </span>
        )}
      </legend>

      {question.helpText && (
        <p id={`${question.id}-help`} className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          {question.helpText}
        </p>
      )}

      <div className="mt-3" aria-describedby={describedBy || undefined}>
        {question.type === 'single_select' && (
          <div className="space-y-2">
            {(question.options ?? []).map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-surface-border px-3 py-2.5 transition-colors hover:bg-surface-sunken has-[:checked]:border-ink has-[:checked]:bg-surface-sunken"
              >
                <input
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={value === option.value}
                  onChange={() => onChange(option.value)}
                  className="mt-1"
                />
                <span className="text-sm text-ink">{option.label}</span>
              </label>
            ))}
          </div>
        )}

        {question.type === 'multi_select' && (
          <div className="space-y-2">
            {(question.options ?? []).map((option) => {
              const selected = Array.isArray(value) ? value : [];
              const checked = selected.includes(option.value);
              return (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-surface-border px-3 py-2.5 transition-colors hover:bg-surface-sunken has-[:checked]:border-ink has-[:checked]:bg-surface-sunken"
                >
                  <input
                    type="checkbox"
                    value={option.value}
                    checked={checked}
                    onChange={() =>
                      onChange(
                        checked
                          ? selected.filter((v) => v !== option.value)
                          : [...selected, option.value],
                      )
                    }
                    className="mt-1"
                  />
                  <span className="text-sm text-ink">{option.label}</span>
                </label>
              );
            })}
          </div>
        )}

        {question.type === 'boolean' && (
          <div className="flex gap-2">
            {[
              { label: 'Yes', v: true },
              { label: 'No', v: false },
            ].map((option) => (
              <label
                key={option.label}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-surface-border px-4 py-2 transition-colors hover:bg-surface-sunken has-[:checked]:border-ink has-[:checked]:bg-surface-sunken"
              >
                <input
                  type="radio"
                  name={question.id}
                  checked={value === option.v}
                  onChange={() => onChange(option.v)}
                />
                <span className="text-sm text-ink">{option.label}</span>
              </label>
            ))}
          </div>
        )}

        {question.type === 'text' && (
          <textarea
            id={question.id}
            rows={3}
            maxLength={question.maxLength}
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => onChange(event.target.value)}
            className="w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint"
            placeholder="Your answer…"
          />
        )}

        {question.type === 'number' && (
          <input
            id={question.id}
            type="number"
            value={typeof value === 'number' ? value : ''}
            onChange={(event) => onChange(Number(event.target.value))}
            className="w-40 rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-ink"
          />
        )}
      </div>

      {error && (
        <p id={`${question.id}-error`} role="alert" className="mt-2 text-sm text-risk-high">
          {error}
        </p>
      )}
    </fieldset>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AnswerSet, AnswerValue, Questionnaire } from '@/lib/framework/types';
import { QuestionField } from './QuestionField';
import { ProgressBar } from './ProgressBar';

/**
 * The questionnaire, driven entirely by the schema the API returned.
 *
 * One step per category, in fixed order. Order is not randomised: question
 * order changes how people answer, and a stable order is what keeps
 * assessments comparable to one another.
 */

interface Props {
  questionnaire: Questionnaire;
  /** Ready-made answer sets, so the tool can be tried without filling in 44 fields. */
  examples: Array<{ slug: string; label: string; answers: AnswerSet }>;
}

export function QuestionnaireForm({ questionnaire, examples }: Props) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerSet>({});
  const [platformName, setPlatformName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const steps = questionnaire.categories;
  const step = steps[stepIndex]!;

  const stepQuestions = useMemo(
    () => questionnaire.questions.filter((q) => q.categoryId === step.id),
    [questionnaire.questions, step.id],
  );

  const isLastStep = stepIndex === steps.length - 1;

  function setAnswer(questionId: string, value: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setErrors((prev) => {
      if (!prev[questionId]) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }

  /**
   * Client-side validation mirrors the server schema; it does not replace it.
   * The server validates every submission regardless of what happened here.
   */
  function validateStep(): boolean {
    const stepErrors: Record<string, string> = {};

    for (const question of stepQuestions) {
      if (!question.required) continue;
      const value = answers[question.id];

      const missing =
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0);

      if (missing) stepErrors[question.id] = 'This question is required.';
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  function goNext() {
    if (!validateStep()) return;
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function loadExample(slug: string) {
    const example = examples.find((e) => e.slug === slug);
    if (!example) return;
    setAnswers(example.answers);
    setPlatformName(example.label);
    setErrors({});
    setStepIndex(0);
  }

  async function submit() {
    if (!validateStep()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          frameworkVersion: questionnaire.frameworkVersion,
          platformName: platformName || null,
          answers,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        // Surface per-question failures on the step that owns them rather
        // than as one opaque banner.
        const details: Array<{ field: string; message: string }> = body?.error?.details ?? [];
        if (details.length > 0) {
          const fieldErrors = Object.fromEntries(details.map((d) => [d.field, d.message]));
          setErrors(fieldErrors);

          const firstBadCategory = questionnaire.questions.find((q) => fieldErrors[q.id])?.categoryId;
          const targetIndex = steps.findIndex((c) => c.id === firstBadCategory);
          if (targetIndex >= 0) setStepIndex(targetIndex);
        }

        setSubmitError(body?.error?.message ?? 'The assessment could not be created.');
        return;
      }

      router.push(`/results/${body.assessmentId}`);
    } catch {
      setSubmitError('Could not reach the API. Is the server running?');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <ProgressBar current={stepIndex} total={steps.length} label={step.name} />
      </div>

      {stepIndex === 0 && (
        <div className="mb-8 rounded-xl border border-surface-border bg-surface p-5">
          <label htmlFor="platformName" className="block text-sm font-medium text-ink">
            Platform or system name (optional)
          </label>
          <input
            id="platformName"
            value={platformName}
            onChange={(event) => setPlatformName(event.target.value)}
            placeholder="e.g. Feed ranking service"
            className="mt-2 w-full rounded-lg border border-surface-border px-3 py-2 text-sm"
          />

          {examples.length > 0 && (
            <div className="mt-4 border-t border-surface-border pt-4">
              <p className="text-sm text-ink-muted">
                Or load a worked example from the use case document:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {examples.map((example) => (
                  <button
                    key={example.slug}
                    type="button"
                    onClick={() => loadExample(example.slug)}
                    className="rounded-full border border-surface-border px-3 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-sunken"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="rounded-xl border border-surface-border bg-surface p-6">
        <h2 className="text-lg font-semibold text-ink">{step.name}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{step.description}</p>

        <div className="mt-6 space-y-8">
          {stepQuestions.map((question) => (
            <QuestionField
              key={question.id}
              question={question}
              value={answers[question.id]}
              onChange={(value) => setAnswer(question.id, value)}
              error={errors[question.id]}
            />
          ))}
        </div>
      </div>

      {submitError && (
        <p role="alert" className="mt-4 rounded-lg bg-risk-high/10 px-4 py-3 text-sm text-risk-high">
          {submitError}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          disabled={stepIndex === 0}
          className="rounded-lg px-4 py-2 text-sm font-medium text-ink-muted disabled:opacity-40"
        >
          Back
        </button>

        {isLastStep ? (
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitting ? 'Assessing…' : 'Run assessment'}
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { QuestionnaireForm } from '@/components/questionnaire/QuestionnaireForm';
import { QUESTIONNAIRE } from '@/lib/framework/questionnaire';
import type { AnswerSet } from '@/lib/framework/types';

export const dynamic = 'force-dynamic';

const EXAMPLE_FILES = [
  { slug: 'social-recommendation', label: 'Social media recommendations' },
  { slug: 'fintech-credit', label: 'Fintech credit decisioning' },
  { slug: 'edtech-tutoring', label: 'EdTech AI tutoring' },
  { slug: 'marketplace-fraud', label: 'Marketplace fraud detection' },
];

/**
 * Loads the bundled example payloads so the form can be pre-filled. Reading
 * them from `examples/` rather than duplicating them keeps the UI, the API
 * docs, and the test fixtures pointing at the same answers.
 */
function loadExamples() {
  return EXAMPLE_FILES.flatMap((file) => {
    try {
      const raw = readFileSync(join(process.cwd(), 'examples', `${file.slug}.json`), 'utf-8');
      const parsed = JSON.parse(raw) as { answers: AnswerSet };
      return [{ slug: file.slug, label: file.label, answers: parsed.answers }];
    } catch {
      return [];
    }
  });
}

export default function AssessPage() {
  return (
    <main>
      <div className="border-b border-surface-border bg-surface">
        <div className="mx-auto max-w-3xl px-6 py-6">
          <Link href="/" className="text-sm font-medium text-ink-muted hover:text-ink">
            ← PlatformGuard
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-ink">Risk assessment</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {QUESTIONNAIRE.questions.length} questions across {QUESTIONNAIRE.categories.length}{' '}
            categories. Answer for one AI system at a time.
          </p>
        </div>
      </div>

      <QuestionnaireForm questionnaire={QUESTIONNAIRE} examples={loadExamples()} />
    </main>
  );
}

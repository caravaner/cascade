import Link from 'next/link';
import { CATEGORIES } from '@/lib/framework/categories';
import { QUESTIONS } from '@/lib/framework/questions';
import { RULES } from '@/lib/scoring/rules';
import { FRAMEWORK_VERSION } from '@/lib/framework/version';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header>
        <p className="text-sm font-medium uppercase tracking-wide text-ink-faint">
          Open source · MIT · v{FRAMEWORK_VERSION}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">PlatformGuard</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
          Answer {QUESTIONS.length} questions about one AI system. Get a risk rating for each of
          nine categories, and the rules and answers behind every one.
        </p>
      </header>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/assess"
          className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white"
        >
          Start an assessment
        </Link>
        <a
          href="/api/questionnaire"
          className="rounded-lg border border-surface-border bg-surface px-5 py-3 text-sm font-semibold text-ink"
        >
          View the API
        </a>
      </div>

      <section className="mt-14">
        <h2 className="text-lg font-semibold text-ink">How it works</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: 'Deterministic scoring',
              body: `${RULES.length} rules map your answers to a risk level per category. The same answers always produce the same result.`,
            },
            {
              title: 'A traceable reason',
              body: 'Every rating carries the rules that produced it and the specific answers that satisfied them. Nothing is a black box.',
            },
            {
              title: 'AI for the writing only',
              body: 'A language model explains the findings and suggests next steps. It sees the scores and cannot change them.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-surface-border bg-surface p-5">
              <h3 className="font-medium text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-ink">The nine categories</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {QUESTIONS.length} questions in total, grouped by what they assess.
        </p>

        <dl className="mt-4 divide-y divide-surface-border overflow-hidden rounded-xl border border-surface-border bg-surface">
          {CATEGORIES.map((category) => (
            <div key={category.id} className="px-5 py-4">
              <dt className="font-medium text-ink">{category.name}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink-muted">
                {category.description}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="mt-14 border-t border-surface-border pt-6 text-sm text-ink-muted">
        <p>
          PlatformGuard is a self-assessment tool, not an audit. It reflects the answers it is given
          and cannot detect an inaccurate one.
        </p>
        <p className="mt-2 text-xs text-ink-faint">
          Runs with no API key: without a language model configured, assessments return complete
          scores and templated explanations.
        </p>
      </footer>
    </main>
  );
}

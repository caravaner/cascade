import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AnalysisNotice, ConsistencyNotice } from '@/components/results/AnalysisNotice';
import { CategoryBreakdown } from '@/components/results/CategoryBreakdown';
import { OverallRiskCard } from '@/components/results/OverallRiskCard';
import { RecommendationList } from '@/components/results/RecommendationList';
import { getAssessment } from '@/lib/assessment/service';
import { store } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let profile;
  try {
    profile = await getAssessment(id, store);
  } catch {
    notFound();
  }

  const explanations = profile.analysis.status === 'ok' ? profile.analysis.explanations : [];
  const recommendations = profile.analysis.status === 'ok' ? profile.analysis.recommendations : [];

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">
            {profile.platformName ?? 'Risk profile'}
          </h1>
          <p className="mt-1 text-sm text-ink-faint">
            Assessment <code>{profile.assessmentId}</code>
          </p>
        </div>
        <Link href="/assess" className="text-sm font-medium text-ink underline underline-offset-4">
          Run another assessment
        </Link>
      </div>

      <div className="space-y-6">
        <OverallRiskCard profile={profile} />

        <AnalysisNotice analysis={profile.analysis} />

        <ConsistencyNotice warnings={profile.consistencyWarnings} />

        <RecommendationList recommendations={recommendations} />

        <section>
          <h2 className="mb-4 text-lg font-semibold text-ink">Category breakdown</h2>
          <CategoryBreakdown categories={profile.categories} explanations={explanations} />
        </section>
      </div>

      <p className="mt-10 border-t border-surface-border pt-6 text-xs leading-relaxed text-ink-faint">
        PlatformGuard is a self-assessment tool, not an audit. This profile reflects the answers
        given and cannot detect an inaccurate one. Assessments are stored in memory and are cleared
        when the server restarts — save this page if you need to keep it.
      </p>
    </main>
  );
}

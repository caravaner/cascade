import { RiskBadge } from '@/components/ui/Badge';
import type { RiskProfile } from '@/lib/assessment/types';

export function OverallRiskCard({ profile }: { profile: RiskProfile }) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface p-8">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-ink-faint">
            Overall risk level
          </p>
          <div className="mt-2">
            <RiskBadge level={profile.overall.level} size="lg" />
          </div>
        </div>

        <div className="ml-auto text-right">
          <p className="text-3xl font-semibold tabular-nums text-ink">
            {profile.overall.riskConcentration}
            <span className="text-lg font-normal text-ink-faint">/9</span>
          </p>
          <p className="text-sm text-ink-muted">categories at High or above</p>
        </div>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-ink-muted">{profile.overall.rationale}</p>

      <p className="mt-4 border-t border-surface-border pt-4 text-xs text-ink-faint">
        Calculated with the <code className="font-medium">{profile.overall.policy}</code> aggregation
        policy · Framework v{profile.frameworkVersion} · {new Date(profile.createdAt).toLocaleString()}
      </p>
    </div>
  );
}

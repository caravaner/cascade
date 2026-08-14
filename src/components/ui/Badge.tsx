import type { RiskLevel } from '@/lib/scoring/types';
import { RISK_BADGE_CLASS, RISK_LABEL } from '@/lib/ui/risk';

export function RiskBadge({ level, size = 'sm' }: { level: RiskLevel; size?: 'sm' | 'lg' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold uppercase tracking-wide ring-1 ring-inset ${
        RISK_BADGE_CLASS[level]
      } ${size === 'lg' ? 'px-4 py-1.5 text-sm' : 'px-2.5 py-0.5 text-xs'}`}
    >
      {RISK_LABEL[level]}
    </span>
  );
}

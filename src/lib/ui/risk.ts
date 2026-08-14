import type { RiskLevel } from '@/lib/scoring/types';

/**
 * Presentation helpers for risk levels.
 *
 * Colour is never the only signal — every level is also spelled out in text,
 * because a colour-coded grid is unreadable to a meaningful share of the
 * people this tool is for.
 */

export const RISK_LABEL: Record<RiskLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const RISK_BADGE_CLASS: Record<RiskLevel, string> = {
  low: 'bg-risk-low/10 text-risk-low ring-risk-low/25',
  medium: 'bg-risk-medium/10 text-risk-medium ring-risk-medium/25',
  high: 'bg-risk-high/10 text-risk-high ring-risk-high/25',
  critical: 'bg-risk-critical/10 text-risk-critical ring-risk-critical/25',
};

export const RISK_BAR_CLASS: Record<RiskLevel, string> = {
  low: 'bg-risk-low',
  medium: 'bg-risk-medium',
  high: 'bg-risk-high',
  critical: 'bg-risk-critical',
};

export const PRIORITY_LABEL: Record<string, string> = {
  immediate: 'Immediate',
  near_term: 'Near term',
  monitor: 'Monitor',
};

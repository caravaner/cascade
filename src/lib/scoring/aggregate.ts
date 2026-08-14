import { CATEGORY_BY_ID } from '@/lib/framework/categories';
import {
  RISK_LEVEL_RANK,
  maxLevel,
  type AggregationPolicy,
  type CategoryScore,
  type OverallRisk,
  type RiskLevel,
} from './types';

/**
 * Deriving one overall level from nine category levels.
 *
 * Two policies are implemented. `max` is the default and what the framework
 * recommends; `weighted` exists because a weighted view is a reasonable thing
 * to want, and having both implemented makes the difference between them
 * inspectable rather than theoretical.
 */

const HIGH_OR_ABOVE: RiskLevel[] = ['high', 'critical'];

function countAtOrAbove(categories: CategoryScore[], level: RiskLevel): number {
  return categories.filter((c) => RISK_LEVEL_RANK[c.level] >= RISK_LEVEL_RANK[level]).length;
}

function nameOf(categoryId: string): string {
  return CATEGORY_BY_ID.get(categoryId)?.name ?? categoryId;
}

function describeDrivers(categories: CategoryScore[], level: RiskLevel): string {
  const drivers = categories.filter((c) => c.level === level);
  if (drivers.length === 0) return '';
  return drivers.map((c) => `${nameOf(c.categoryId)} (${c.level})`).join(', ');
}

/**
 * `max` — the overall level is the highest single category level.
 *
 * The reason this is the default: an averaging rule lets a Critical finding in
 * one category be offset by low scores elsewhere. For a safety framework that
 * is the wrong failure mode. A platform with a Critical child-safety finding
 * and eight otherwise clean categories does not have a moderate problem; it
 * has a Critical problem and eight irrelevant reassurances.
 *
 * What the average was reaching for — the difference between one bad category
 * and five — is reported separately as `riskConcentration`, so the nuance is
 * kept without letting it lower the headline.
 */
function aggregateMax(categories: CategoryScore[]): OverallRisk {
  const level = categories.reduce<RiskLevel>((acc, c) => maxLevel(acc, c.level), 'low');
  const concentration = countAtOrAbove(categories, 'high');
  const drivers = describeDrivers(categories, level);

  const rationale =
    level === 'low'
      ? 'Overall Low: no category triggered a rule above Low.'
      : `Overall ${level}: highest category level, driven by ${drivers}. ` +
        `${concentration} of ${categories.length} categories are at High or above.`;

  return { level, policy: 'max', riskConcentration: concentration, rationale };
}

/**
 * `weighted` — a weighted mean of category levels, with two hard overrides.
 *
 * The overrides are what keep the average honest:
 *   - any Critical category forces the overall level to at least High;
 *   - two or more Critical categories force Critical outright.
 *
 * Without them, an average can report a system with a Critical child-safety
 * finding as Medium, which is precisely the outcome the framework exists to
 * prevent.
 */
function aggregateWeighted(categories: CategoryScore[]): OverallRisk {
  let weightedSum = 0;
  let totalWeight = 0;

  for (const category of categories) {
    const weight = CATEGORY_BY_ID.get(category.categoryId)?.weight ?? 1;
    weightedSum += weight * RISK_LEVEL_RANK[category.level];
    totalWeight += weight;
  }

  const mean = totalWeight === 0 ? 0 : weightedSum / totalWeight;

  let level: RiskLevel;
  if (mean < 0.75) level = 'low';
  else if (mean < 1.75) level = 'medium';
  else if (mean < 2.5) level = 'high';
  else level = 'critical';

  // Floor overrides. Nine categories dilute hard: two High categories among
  // seven Low ones produce a mean under 1.0, which would report a platform
  // with two serious problems as Low. The floors below stop the mean from
  // erasing findings it is only supposed to weigh.
  const criticalCount = categories.filter((c) => c.level === 'critical').length;
  const highCount = categories.filter((c) => c.level === 'high').length;
  let overrideNote = '';

  if (criticalCount >= 2) {
    level = 'critical';
    overrideNote = ` Escalated to Critical: ${criticalCount} categories are Critical.`;
  } else if (criticalCount === 1 && RISK_LEVEL_RANK[level] < RISK_LEVEL_RANK.high) {
    level = 'high';
    overrideNote = ' Raised to High: a Critical category cannot be averaged below High.';
  } else if (highCount >= 2 && RISK_LEVEL_RANK[level] < RISK_LEVEL_RANK.high) {
    level = 'high';
    overrideNote = ` Raised to High: ${highCount} categories are High.`;
  } else if (highCount === 1 && RISK_LEVEL_RANK[level] < RISK_LEVEL_RANK.medium) {
    level = 'medium';
    overrideNote = ' Raised to Medium: one category is High.';
  }

  const concentration = countAtOrAbove(categories, 'high');
  const rationale =
    `Overall ${level}: weighted mean of category levels is ${mean.toFixed(2)} of 3.00.` +
    overrideNote +
    ` ${concentration} of ${categories.length} categories are at High or above.`;

  return { level, policy: 'weighted', riskConcentration: concentration, rationale };
}

export function aggregate(
  categories: CategoryScore[],
  policy: AggregationPolicy,
): OverallRisk {
  return policy === 'weighted' ? aggregateWeighted(categories) : aggregateMax(categories);
}

export { HIGH_OR_ABOVE };

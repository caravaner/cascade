import type { Category } from './types';

/**
 * The nine risk categories from the PlatformGuard framework.
 *
 * Weights are used only by the `weighted` aggregation policy. They encode a
 * judgement about which dimensions carry the most consequence when a platform
 * gets them wrong — oversight, safeguards, and effects on vulnerable groups
 * are weighted above descriptive categories such as deployment context.
 */
export const CATEGORIES: Category[] = [
  {
    id: 'ai_system_profile',
    name: 'AI System Profile',
    description:
      'What the system is and how much autonomy it exercises over decisions that affect people.',
    weight: 4,
  },
  {
    id: 'user_base',
    name: 'User Base',
    description: 'Who is exposed to the system, at what scale, and under what conditions.',
    weight: 3,
  },
  {
    id: 'data_handling',
    name: 'Data Handling',
    description: 'What data feeds the system, how long it is kept, and who else sees it.',
    weight: 4,
  },
  {
    id: 'deployment_context',
    name: 'Deployment Context',
    description:
      'Where and how the system is used, including regulated settings and whether users know it is in play.',
    weight: 3,
  },
  {
    id: 'potential_harms',
    name: 'Potential Harms',
    description: 'What categories of harm the system could plausibly cause, and how severely.',
    weight: 5,
  },
  {
    id: 'vulnerable_populations',
    name: 'Vulnerable Populations',
    description:
      'Whether the system disproportionately affects groups less able to absorb or contest harm.',
    weight: 5,
  },
  {
    id: 'human_oversight',
    name: 'Human Oversight',
    description:
      'The degree and quality of human involvement in the system’s decisions, and whether that involvement can actually change an outcome.',
    weight: 5,
  },
  {
    id: 'safeguards',
    name: 'Safeguards',
    description: 'What controls are already in place to prevent, bound, or remedy harm.',
    weight: 5,
  },
  {
    id: 'monitoring',
    name: 'Monitoring',
    description:
      'How the system’s behaviour and impact are tracked over time, and whether anyone would notice it going wrong.',
    weight: 4,
  },
];

export const CATEGORY_BY_ID: ReadonlyMap<string, Category> = new Map(
  CATEGORIES.map((c) => [c.id, c]),
);

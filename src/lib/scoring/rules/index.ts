import type { Rule } from '../types';
import { AI_SYSTEM_PROFILE_RULES } from './ai-system-profile';
import { USER_BASE_RULES } from './user-base';
import { DATA_HANDLING_RULES } from './data-handling';
import { DEPLOYMENT_CONTEXT_RULES } from './deployment-context';
import { POTENTIAL_HARMS_RULES } from './potential-harms';
import { VULNERABLE_POPULATIONS_RULES } from './vulnerable-populations';
import { HUMAN_OVERSIGHT_RULES } from './human-oversight';
import { SAFEGUARDS_RULES } from './safeguards';
import { MONITORING_RULES } from './monitoring';

/**
 * The complete rule set.
 *
 * Rules are data. Adding one is a change to this directory and nothing else —
 * no engine change, no API change, no UI change. The planned YouthShield child
 * and teen safety module (v2) is expected to arrive as an additional rule file
 * here plus its own questions, not as a parallel scoring path.
 */
export const RULES: Rule[] = [
  ...AI_SYSTEM_PROFILE_RULES,
  ...USER_BASE_RULES,
  ...DATA_HANDLING_RULES,
  ...DEPLOYMENT_CONTEXT_RULES,
  ...POTENTIAL_HARMS_RULES,
  ...VULNERABLE_POPULATIONS_RULES,
  ...HUMAN_OVERSIGHT_RULES,
  ...SAFEGUARDS_RULES,
  ...MONITORING_RULES,
];

export const RULE_BY_ID: ReadonlyMap<string, Rule> = new Map(RULES.map((r) => [r.id, r]));

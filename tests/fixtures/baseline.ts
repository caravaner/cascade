import type { AnswerSet } from '@/lib/framework/types';

/**
 * A well-governed platform: every answer at its lowest-risk value.
 *
 * Two jobs. It asserts a floor — a platform doing everything right scores Low
 * across all nine categories — and it is the base state the per-rule tests
 * perturb, so a rule that fires here would be firing on a clean profile.
 */
export const BASELINE_ANSWERS: AnswerSet = {
  'ai.system_description': 'An internal classifier that suggests tags for support tickets.',
  'ai.system_type': 'classification',
  'ai.autonomy_level': 'advisory',
  'ai.decision_impact': 'informational',
  'ai.output_reversibility': 'easily_reversible',
  'ai.model_provenance': 'third_party_api',

  'users.scale': 'under_1k',
  'users.includes_minors': 'no',
  'users.age_verification': 'verified',
  'users.geographic_scope': 'single_country',
  'users.opt_out_available': true,

  'data.sensitive_categories': ['none'],
  'data.retention_period': 'session_only',
  'data.used_for_training': 'no',
  'data.third_party_sharing': false,
  'data.deletion_mechanism': 'self_service',

  'deploy.stage': 'internal_testing',
  'deploy.regulated_sector': ['none'],
  'deploy.user_awareness': 'clearly_disclosed',
  'deploy.jurisdictional_obligations': 'identified_addressed',

  'harms.categories': ['none_identified'],
  'harms.severity_worst_case': 'negligible',
  'harms.affected_scale': 'individual',
  'harms.assessment_conducted': 'documented',

  'vuln.groups_present': ['none_identified'],
  'vuln.tailored_protections': 'comprehensive',
  'vuln.accessibility_tested': true,
  'vuln.disproportionate_impact_tested': 'yes',

  'oversight.review_coverage': 'all_decisions',
  'oversight.pre_action_review': true,
  'oversight.reviewer_authority': 'can_override',
  'oversight.reviewer_training': 'formal_program',
  'oversight.escalation_path': true,

  'safeguards.appeals_process': 'exists_timely',
  'safeguards.content_boundaries': 'layered',
  'safeguards.rate_limiting': true,
  'safeguards.red_teaming': 'ongoing',
  'safeguards.incident_response_plan': true,

  'monitoring.audit_cadence': 'continuous',
  'monitoring.false_positive_tracking': true,
  'monitoring.outcome_disparity_tracking': 'yes',
  'monitoring.user_feedback_channel': true,
  'monitoring.drift_detection': true,
};

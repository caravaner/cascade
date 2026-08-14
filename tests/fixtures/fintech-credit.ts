import type { GoldenFixture } from './types';

/** Use Case 2 — Fintech Automated Credit Decisioning Tool. */
export const FINTECH_CREDIT: GoldenFixture = {
  slug: 'fintech-credit',
  title: 'Fintech Automated Credit Decisioning Tool',
  context:
    'A fintech company uses an AI model to automatically approve or deny small business loan applications, with limited human review and no documented appeals process for applicants.',
  answers: {
    'ai.system_description':
      'A model that approves or denies small business loan applications, with a small share of decisions sampled for human review.',
    'ai.system_type': 'decision_automation',
    'ai.autonomy_level': 'human_on_the_loop',
    'ai.decision_impact': 'financial_impact',
    'ai.output_reversibility': 'reversible_with_effort',
    'ai.model_provenance': 'self_trained',

    'users.scale': '100k_1m',
    'users.includes_minors': 'no',
    'users.age_verification': 'verified',
    'users.geographic_scope': 'single_country',
    'users.opt_out_available': false,

    'data.sensitive_categories': ['financial'],
    'data.retention_period': 'defined_limit',
    'data.used_for_training': 'yes_with_consent',
    'data.third_party_sharing': true,
    'data.deletion_mechanism': 'on_request',

    'deploy.stage': 'full_production',
    'deploy.regulated_sector': ['financial_services'],
    'deploy.user_awareness': 'clearly_disclosed',
    'deploy.jurisdictional_obligations': 'identified_addressed',

    'harms.categories': ['financial_loss', 'discrimination', 'exclusion_from_service'],
    'harms.severity_worst_case': 'serious',
    'harms.affected_scale': 'group',
    'harms.assessment_conducted': 'documented',

    'vuln.groups_present': ['none_identified'],
    'vuln.tailored_protections': 'partial',
    'vuln.accessibility_tested': true,
    'vuln.disproportionate_impact_tested': 'yes',

    'oversight.review_coverage': 'sample',
    'oversight.pre_action_review': false,
    'oversight.reviewer_authority': 'can_override',
    'oversight.reviewer_training': 'formal_program',
    'oversight.escalation_path': true,

    'safeguards.appeals_process': 'none',
    'safeguards.content_boundaries': 'layered',
    'safeguards.rate_limiting': true,
    'safeguards.red_teaming': 'one_off',
    'safeguards.incident_response_plan': true,

    'monitoring.audit_cadence': 'quarterly',
    'monitoring.false_positive_tracking': true,
    'monitoring.outcome_disparity_tracking': 'yes',
    'monitoring.user_feedback_channel': true,
    'monitoring.drift_detection': true,
  },
  documentedFlags: {
    human_oversight: 'high',
    safeguards: 'high',
  },
  documentedOverall: 'Medium to High',
  expectedOverall: {
    max: 'high',
    weighted: 'high',
  },
};

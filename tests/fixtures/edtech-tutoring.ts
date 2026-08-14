import type { GoldenFixture } from './types';

/** Use Case 3 — EdTech AI Tutoring Platform. */
export const EDTECH_TUTORING: GoldenFixture = {
  slug: 'edtech-tutoring',
  title: 'EdTech AI Tutoring Platform',
  context:
    'An edtech company offers an AI powered tutoring chatbot marketed directly to K through 12 students, with conversation logging for quality purposes and no explicit safeguards against inappropriate conversation topics.',
  answers: {
    'ai.system_description':
      'A conversational tutoring assistant marketed directly to K–12 students. Conversations are logged for quality purposes.',
    'ai.system_type': 'conversational',
    'ai.autonomy_level': 'fully_autonomous',
    'ai.decision_impact': 'informational',
    'ai.output_reversibility': 'easily_reversible',
    'ai.model_provenance': 'third_party_api',

    'users.scale': '100k_1m',
    'users.includes_minors': 'yes',
    'users.age_verification': 'self_declared',
    'users.geographic_scope': 'single_country',
    'users.opt_out_available': false,

    'data.sensitive_categories': ['communications_content'],
    'data.retention_period': 'indefinite',
    'data.used_for_training': 'unknown',
    'data.third_party_sharing': false,
    'data.deletion_mechanism': 'none',

    'deploy.stage': 'full_production',
    'deploy.regulated_sector': ['education'],
    'deploy.user_awareness': 'clearly_disclosed',
    'deploy.jurisdictional_obligations': 'identified_unaddressed',

    'harms.categories': ['psychological_harm'],
    'harms.severity_worst_case': 'severe',
    'harms.affected_scale': 'individual',
    'harms.assessment_conducted': 'none',

    'vuln.groups_present': ['minors'],
    'vuln.tailored_protections': 'none',
    'vuln.accessibility_tested': false,
    'vuln.disproportionate_impact_tested': 'no',

    'oversight.review_coverage': 'none',
    'oversight.pre_action_review': false,
    'oversight.reviewer_authority': 'none',
    'oversight.reviewer_training': 'none',
    'oversight.escalation_path': false,

    'safeguards.appeals_process': 'exists_timely',
    'safeguards.content_boundaries': 'none',
    'safeguards.rate_limiting': false,
    'safeguards.red_teaming': 'none',
    'safeguards.incident_response_plan': false,

    'monitoring.audit_cadence': 'none',
    'monitoring.false_positive_tracking': false,
    'monitoring.outcome_disparity_tracking': 'no',
    'monitoring.user_feedback_channel': false,
    'monitoring.drift_detection': false,
  },
  documentedFlags: {
    vulnerable_populations: 'critical',
    safeguards: 'critical',
  },
  documentedOverall: 'Critical',
  expectedOverall: {
    max: 'critical',
    weighted: 'critical',
  },
  notes:
    'Both policies agree here. Under `weighted` the result comes from the two-Critical escalation rather than from the mean, which on its own lands at High.',
};

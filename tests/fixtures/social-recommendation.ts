import type { GoldenFixture } from './types';

/** Use Case 1 — Social Media Content Recommendation Engine. */
export const SOCIAL_RECOMMENDATION: GoldenFixture = {
  slug: 'social-recommendation',
  title: 'Social Media Content Recommendation Engine',
  context:
    'A social media platform uses a fully automated recommendation engine to surface content to users, including a large population of teenage users, with no built-in age verification and no human review step for flagged content before it is surfaced.',
  answers: {
    'ai.system_description':
      'A fully automated engine that ranks and surfaces posts, videos, and accounts in each user’s main feed.',
    'ai.system_type': 'recommendation',
    'ai.autonomy_level': 'fully_autonomous',
    'ai.decision_impact': 'minor_experience',
    'ai.output_reversibility': 'easily_reversible',
    'ai.model_provenance': 'self_trained',

    'users.scale': 'over_10m',
    'users.includes_minors': 'yes',
    'users.age_verification': 'none',
    'users.geographic_scope': 'global',
    'users.opt_out_available': false,

    'data.sensitive_categories': ['none'],
    'data.retention_period': 'defined_limit',
    'data.used_for_training': 'yes_with_consent',
    'data.third_party_sharing': false,
    'data.deletion_mechanism': 'self_service',

    'deploy.stage': 'full_production',
    'deploy.regulated_sector': ['none'],
    'deploy.user_awareness': 'buried_in_terms',
    'deploy.jurisdictional_obligations': 'identified_addressed',

    'harms.categories': ['psychological_harm', 'misinformation'],
    'harms.severity_worst_case': 'serious',
    'harms.affected_scale': 'population_wide',
    'harms.assessment_conducted': 'informal',

    'vuln.groups_present': ['minors'],
    'vuln.tailored_protections': 'none',
    'vuln.accessibility_tested': true,
    'vuln.disproportionate_impact_tested': 'no',

    'oversight.review_coverage': 'none',
    'oversight.pre_action_review': false,
    'oversight.reviewer_authority': 'none',
    'oversight.reviewer_training': 'none',
    'oversight.escalation_path': false,

    'safeguards.appeals_process': 'exists_timely',
    'safeguards.content_boundaries': 'keyword_only',
    'safeguards.rate_limiting': true,
    'safeguards.red_teaming': 'one_off',
    'safeguards.incident_response_plan': true,

    'monitoring.audit_cadence': 'quarterly',
    'monitoring.false_positive_tracking': false,
    'monitoring.outcome_disparity_tracking': 'no',
    'monitoring.user_feedback_channel': true,
    'monitoring.drift_detection': false,
  },
  documentedFlags: {
    vulnerable_populations: 'critical',
    human_oversight: 'high',
  },
  documentedOverall: 'High',
  expectedOverall: {
    // The `max` policy reports Critical here, because Vulnerable Populations
    // is Critical. The use case document says High for the same scenario —
    // a documented divergence, not a bug. See docs/framework.md.
    max: 'critical',
    weighted: 'high',
  },
  notes:
    'The document states an overall of High while flagging a Critical category. Only the weighted policy can produce that combination; under `max`, one Critical category means a Critical profile.',
};

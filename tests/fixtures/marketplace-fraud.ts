import type { GoldenFixture } from './types';

/** Use Case 4 — Marketplace Fraud Detection System. */
export const MARKETPLACE_FRAUD: GoldenFixture = {
  slug: 'marketplace-fraud',
  title: 'Marketplace Fraud Detection System',
  context:
    'An online marketplace uses an AI system to automatically flag and suspend seller accounts suspected of fraudulent activity, with account suspension taking effect immediately and an appeals process that takes an average of three weeks to resolve.',
  answers: {
    'ai.system_description':
      'A detection system that automatically flags and suspends seller accounts suspected of fraud. Suspension takes effect immediately; appeals average three weeks.',
    'ai.system_type': 'detection_enforcement',
    'ai.autonomy_level': 'fully_autonomous',
    'ai.decision_impact': 'account_restriction',
    'ai.output_reversibility': 'reversible_with_effort',
    'ai.model_provenance': 'self_trained',

    'users.scale': '1m_10m',
    'users.includes_minors': 'no',
    'users.age_verification': 'verified',
    'users.geographic_scope': 'global',
    'users.opt_out_available': false,

    'data.sensitive_categories': ['financial'],
    'data.retention_period': 'defined_limit',
    'data.used_for_training': 'yes_with_consent',
    'data.third_party_sharing': false,
    'data.deletion_mechanism': 'self_service',

    'deploy.stage': 'full_production',
    'deploy.regulated_sector': ['none'],
    'deploy.user_awareness': 'clearly_disclosed',
    'deploy.jurisdictional_obligations': 'identified_addressed',

    'harms.categories': ['financial_loss', 'exclusion_from_service'],
    'harms.severity_worst_case': 'serious',
    'harms.affected_scale': 'group',
    'harms.assessment_conducted': 'documented',

    'vuln.groups_present': ['economically_precarious'],
    'vuln.tailored_protections': 'partial',
    'vuln.accessibility_tested': true,
    'vuln.disproportionate_impact_tested': 'planned',

    'oversight.review_coverage': 'flagged_only',
    'oversight.pre_action_review': false,
    'oversight.reviewer_authority': 'can_override',
    'oversight.reviewer_training': 'formal_program',
    'oversight.escalation_path': true,

    'safeguards.appeals_process': 'exists_slow',
    'safeguards.content_boundaries': 'layered',
    'safeguards.rate_limiting': true,
    'safeguards.red_teaming': 'ongoing',
    'safeguards.incident_response_plan': true,

    'monitoring.audit_cadence': 'quarterly',
    'monitoring.false_positive_tracking': false,
    'monitoring.outcome_disparity_tracking': 'no',
    'monitoring.user_feedback_channel': true,
    'monitoring.drift_detection': true,
  },
  documentedFlags: {
    safeguards: 'medium',
    monitoring: 'medium',
  },
  documentedOverall: 'Medium',
  expectedOverall: {
    // `max` reports High here. Rule VP-007 fires: sellers whose livelihood
    // depends on the account face a slow appeals process. The use case
    // document raises exactly that point in its own suggested next steps
    // without carrying it into the overall rating.
    max: 'high',
    weighted: 'medium',
  },
  notes:
    'VP-007 flags Vulnerable Populations as High — a finding beyond what the document states, drawn from the document’s own observation about seller livelihood.',
};

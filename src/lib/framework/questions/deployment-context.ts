import type { Question } from '../types';

export const DEPLOYMENT_CONTEXT_QUESTIONS: Question[] = [
  {
    id: 'deploy.stage',
    categoryId: 'deployment_context',
    type: 'single_select',
    prompt: 'What stage is the system at?',
    required: true,
    options: [
      { value: 'design', label: 'Design — not yet built' },
      { value: 'internal_testing', label: 'Internal testing only' },
      { value: 'limited_pilot', label: 'Limited pilot with real users' },
      { value: 'full_production', label: 'Full production' },
    ],
  },
  {
    id: 'deploy.regulated_sector',
    categoryId: 'deployment_context',
    type: 'multi_select',
    prompt: 'Does the system operate in any of these regulated domains?',
    helpText:
      'These are domains where automated decisions commonly carry specific legal obligations.',
    required: true,
    options: [
      { value: 'none', label: 'None of these' },
      { value: 'financial_services', label: 'Financial services — credit, lending, insurance' },
      { value: 'healthcare', label: 'Healthcare' },
      { value: 'education', label: 'Education' },
      { value: 'employment', label: 'Employment — hiring, evaluation, scheduling' },
      { value: 'housing', label: 'Housing' },
      { value: 'law_enforcement', label: 'Law enforcement or public safety' },
    ],
  },
  {
    id: 'deploy.user_awareness',
    categoryId: 'deployment_context',
    type: 'single_select',
    prompt: 'Do affected users know an AI system is involved?',
    required: true,
    options: [
      { value: 'not_disclosed', label: 'No — it is not disclosed' },
      { value: 'buried_in_terms', label: 'Only in terms of service or a privacy policy' },
      { value: 'clearly_disclosed', label: 'Yes — clearly disclosed at the point of use' },
    ],
  },
  {
    id: 'deploy.jurisdictional_obligations',
    categoryId: 'deployment_context',
    type: 'single_select',
    prompt: 'Have the legal obligations that apply in your operating jurisdictions been identified?',
    required: true,
    options: [
      { value: 'none_identified', label: 'We believe none apply' },
      { value: 'identified_unaddressed', label: 'Identified, but not yet addressed' },
      { value: 'identified_addressed', label: 'Identified and addressed' },
      { value: 'unknown', label: 'Not sure' },
    ],
  },
];

import type { Question } from '../types';

export const AI_SYSTEM_PROFILE_QUESTIONS: Question[] = [
  {
    id: 'ai.system_description',
    categoryId: 'ai_system_profile',
    type: 'text',
    prompt: 'In a sentence or two, what does this AI system do?',
    helpText:
      'Plain language is fine. This is passed to the analysis layer for context and is never scored — free text is deliberately kept out of the rule engine so that scoring stays deterministic.',
    required: true,
    maxLength: 600,
    contextOnly: true,
  },
  {
    id: 'ai.system_type',
    categoryId: 'ai_system_profile',
    type: 'single_select',
    prompt: 'Which best describes the system’s primary function?',
    required: true,
    options: [
      { value: 'recommendation', label: 'Recommends or ranks content, products, or people' },
      { value: 'classification', label: 'Classifies or scores items, accounts, or submissions' },
      { value: 'generative_content', label: 'Generates content — text, images, audio, or video' },
      { value: 'conversational', label: 'Converses directly with users' },
      { value: 'decision_automation', label: 'Makes or recommends decisions about individuals' },
      { value: 'detection_enforcement', label: 'Detects violations and takes enforcement action' },
      { value: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'ai.autonomy_level',
    categoryId: 'ai_system_profile',
    type: 'single_select',
    prompt: 'How much autonomy does the system have over its outputs?',
    helpText:
      '“Human on the loop” means a person monitors outcomes but does not approve each one. “Human approval required” means nothing takes effect until a person signs off.',
    required: true,
    options: [
      { value: 'advisory', label: 'Advisory only — a person decides what to do with the output' },
      { value: 'human_approval_required', label: 'A human must approve before anything takes effect' },
      { value: 'human_on_the_loop', label: 'Acts on its own; a human monitors after the fact' },
      { value: 'fully_autonomous', label: 'Fully autonomous — acts with no human involvement' },
    ],
  },
  {
    id: 'ai.decision_impact',
    categoryId: 'ai_system_profile',
    type: 'single_select',
    prompt: 'If the system gets an output wrong, what is the worst thing that happens to the affected person?',
    required: true,
    options: [
      { value: 'informational', label: 'They see less relevant information' },
      { value: 'minor_experience', label: 'Their experience of the product degrades' },
      { value: 'account_restriction', label: 'Their account is restricted, suspended, or removed' },
      { value: 'financial_impact', label: 'They lose money, credit, or an economic opportunity' },
      {
        value: 'irreversible_enforcement',
        label: 'They face immediate enforcement that is hard to undo — loss of livelihood, access, or standing',
      },
    ],
  },
  {
    id: 'ai.output_reversibility',
    categoryId: 'ai_system_profile',
    type: 'single_select',
    prompt: 'How reversible is an incorrect output once it has taken effect?',
    required: true,
    options: [
      { value: 'easily_reversible', label: 'Easily reversible — undone in minutes, no lasting trace' },
      { value: 'reversible_with_effort', label: 'Reversible, but it takes a process and time' },
      { value: 'effectively_permanent', label: 'Effectively permanent once it has happened' },
    ],
  },
  {
    id: 'ai.model_provenance',
    categoryId: 'ai_system_profile',
    type: 'single_select',
    prompt: 'Where does the underlying model come from?',
    required: true,
    options: [
      { value: 'third_party_api', label: 'A third-party API used as-is' },
      { value: 'fine_tuned', label: 'A third-party model fine-tuned on our data' },
      { value: 'self_trained', label: 'Trained in-house' },
      { value: 'unknown', label: 'We are not certain' },
    ],
  },
];

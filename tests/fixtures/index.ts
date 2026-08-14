import { SOCIAL_RECOMMENDATION } from './social-recommendation';
import { FINTECH_CREDIT } from './fintech-credit';
import { EDTECH_TUTORING } from './edtech-tutoring';
import { MARKETPLACE_FRAUD } from './marketplace-fraud';
import type { GoldenFixture } from './types';

/**
 * The four scenarios from the PlatformGuard use case document.
 *
 * They are the executable form of that document: if the engine reproduces
 * these category flags, the white paper is describing a system that behaves as
 * claimed. If it stops reproducing them, either the rules changed or the
 * document needs updating — and the test says which.
 */
export const GOLDEN_FIXTURES: GoldenFixture[] = [
  SOCIAL_RECOMMENDATION,
  FINTECH_CREDIT,
  EDTECH_TUTORING,
  MARKETPLACE_FRAUD,
];

export { SOCIAL_RECOMMENDATION, FINTECH_CREDIT, EDTECH_TUTORING, MARKETPLACE_FRAUD };
export type { GoldenFixture };

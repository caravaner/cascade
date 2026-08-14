import { MemoryStore } from './memory';
import type { Store } from './types';

/**
 * The process-wide store.
 *
 * Next.js can re-evaluate modules across dev reloads and serverless
 * invocations, so the instance is pinned to a global to keep a single map per
 * process rather than one per module instance.
 */
const globalForStore = globalThis as typeof globalThis & {
  __platformguardStore?: Store;
};

export const store: Store = globalForStore.__platformguardStore ?? new MemoryStore();

if (process.env.NODE_ENV !== 'production') {
  globalForStore.__platformguardStore = store;
}

export { MemoryStore };
export type { Store };

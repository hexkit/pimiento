import { type SeedStore } from '../models/SeedStore.js';
import { CIRCUIT_ALLEY_STORE } from './circuitAlleyStore.js';
import { HARBOR_AND_PINE_STORE } from './harborAndPineStore.js';
import { PAPER_LANTERN_STORE } from './paperLanternStore.js';

export const SEED_STORES: readonly SeedStore[] = [
  CIRCUIT_ALLEY_STORE,
  HARBOR_AND_PINE_STORE,
  PAPER_LANTERN_STORE,
];

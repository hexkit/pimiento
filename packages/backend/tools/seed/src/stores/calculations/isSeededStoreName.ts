import { SEED_STORE_NAME_SUFFIX } from '../data/seedStoreNameSuffix.js';

export function isSeededStoreName(name: string): boolean {
  return name.endsWith(SEED_STORE_NAME_SUFFIX);
}

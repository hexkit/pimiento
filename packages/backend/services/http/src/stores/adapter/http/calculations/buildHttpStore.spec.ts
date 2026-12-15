import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { buildHttpStore } from './buildHttpStore.js';

describe(buildHttpStore, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildHttpStore(StoreFixtures.any);
    });

    it('should return the id and the name', () => {
      expect(result).toStrictEqual({
        id: StoreFixtures.any.id,
        name: StoreFixtures.any.name,
      });
    });
  });
});

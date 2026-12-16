import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { buildHttpStore } from './buildHttpStore.js';

describe(buildHttpStore, () => {
  describe('having a response with a store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpStore({ store: StoreFixtures.any });
      });

      it('should return the id and the name', () => {
        expect(result).toStrictEqual({
          id: StoreFixtures.any.id,
          name: StoreFixtures.any.name,
        });
      });
    });
  });

  describe('having a response without a store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpStore({});
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The store service answered without a store'),
        );
      });
    });
  });
});

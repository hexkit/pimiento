import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildHttpFulfillmentSet } from './buildHttpFulfillmentSet.js';

describe(buildHttpFulfillmentSet, () => {
  describe('having a fulfillment set', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpFulfillmentSet([
          FulfillmentFixtures.anyFulfillmentSet,
        ]);
      });

      it('should return the id, the name and the store id', () => {
        expect(result).toStrictEqual({
          id: FulfillmentFixtures.anyFulfillmentSet.id,
          name: FulfillmentFixtures.anyFulfillmentSet.name,
          storeId: FulfillmentFixtures.anyFulfillmentSet.storeId,
        });
      });
    });
  });

  describe('having no fulfillment sets', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpFulfillmentSet([]);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The fulfillment set service answered without a fulfillment set',
          ),
        );
      });
    });
  });
});

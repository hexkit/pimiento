import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildHttpShippingProfile } from './buildHttpShippingProfile.js';

describe(buildHttpShippingProfile, () => {
  describe('having a shipping profile', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpShippingProfile(
          FulfillmentFixtures.anyShippingProfile,
        );
      });

      it('should return the id, the name and the store id', () => {
        expect(result).toStrictEqual({
          id: FulfillmentFixtures.anyShippingProfile.id,
          name: FulfillmentFixtures.anyShippingProfile.name,
          storeId: FulfillmentFixtures.anyShippingProfile.storeId,
        });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpShippingProfile(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The shipping profile service answered without a shipping profile',
          ),
        );
      });
    });
  });
});

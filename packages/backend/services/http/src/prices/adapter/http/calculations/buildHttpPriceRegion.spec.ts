import { beforeAll, describe, expect, it } from 'vitest';

import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { buildHttpPriceRegion } from './buildHttpPriceRegion.js';

describe(buildHttpPriceRegion, () => {
  describe('having a price region and unordered country codes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpPriceRegion(PriceFixtures.anyPriceRegion, [
          'FR',
          'ES',
        ]);
      });

      it('should return the price region with its country codes in order', () => {
        expect(result).toStrictEqual(PriceFixtures.anyHttpPriceRegion);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpPriceRegion(undefined, []);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The price region service answered without a price region'),
        );
      });
    });
  });
});

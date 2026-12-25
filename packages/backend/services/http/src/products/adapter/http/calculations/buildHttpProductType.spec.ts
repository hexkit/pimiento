import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpProductType } from './buildHttpProductType.js';

describe(buildHttpProductType, () => {
  describe('having a product type', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductType(ProductFixtures.anyProductType);
      });

      it('should return the product type', () => {
        expect(result).toStrictEqual(ProductFixtures.anyHttpProductType);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProductType(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The product type service answered without a product type'),
        );
      });
    });
  });
});

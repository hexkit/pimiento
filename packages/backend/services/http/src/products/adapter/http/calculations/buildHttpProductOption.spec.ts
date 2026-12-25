import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpProductOption } from './buildHttpProductOption.js';

describe(buildHttpProductOption, () => {
  describe('having a product option', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductOption(ProductFixtures.anyProductOption);
      });

      it('should return the product option', () => {
        expect(result).toStrictEqual(ProductFixtures.anyHttpProductOption);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProductOption(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The product option service answered without a product option',
          ),
        );
      });
    });
  });
});

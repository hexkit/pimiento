import { beforeAll, describe, expect, it } from 'vitest';

import { ProductTypeValueAlreadyUsedError } from './ProductTypeValueAlreadyUsedError.js';

describe(ProductTypeValueAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductTypeValueAlreadyUsedError',
        new ProductTypeValueAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductTypeValueAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductTypeValueAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductTypeValueAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductTypeValueAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

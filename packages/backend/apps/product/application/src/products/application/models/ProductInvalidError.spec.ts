import { beforeAll, describe, expect, it } from 'vitest';

import { ProductInvalidError } from './ProductInvalidError.js';

describe(ProductInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductInvalidError', new ProductInvalidError(), true],
      [
        'an object marked by another copy of ProductInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

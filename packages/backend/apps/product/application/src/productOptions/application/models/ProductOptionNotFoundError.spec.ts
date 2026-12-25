import { beforeAll, describe, expect, it } from 'vitest';

import { ProductOptionNotFoundError } from './ProductOptionNotFoundError.js';

describe(ProductOptionNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductOptionNotFoundError', new ProductOptionNotFoundError(), true],
      [
        'an object marked by another copy of ProductOptionNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductOptionNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductOptionNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductOptionNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

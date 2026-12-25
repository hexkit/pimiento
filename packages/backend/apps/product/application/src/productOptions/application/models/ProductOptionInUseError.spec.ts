import { beforeAll, describe, expect, it } from 'vitest';

import { ProductOptionInUseError } from './ProductOptionInUseError.js';

describe(ProductOptionInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductOptionInUseError', new ProductOptionInUseError(), true],
      [
        'an object marked by another copy of ProductOptionInUseError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductOptionInUseError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductOptionInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductOptionInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

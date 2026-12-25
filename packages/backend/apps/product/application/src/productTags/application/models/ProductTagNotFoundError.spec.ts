import { beforeAll, describe, expect, it } from 'vitest';

import { ProductTagNotFoundError } from './ProductTagNotFoundError.js';

describe(ProductTagNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductTagNotFoundError', new ProductTagNotFoundError(), true],
      [
        'an object marked by another copy of ProductTagNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductTagNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductTagNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductTagNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

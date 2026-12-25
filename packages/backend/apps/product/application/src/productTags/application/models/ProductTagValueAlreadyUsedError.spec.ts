import { beforeAll, describe, expect, it } from 'vitest';

import { ProductTagValueAlreadyUsedError } from './ProductTagValueAlreadyUsedError.js';

describe(ProductTagValueAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductTagValueAlreadyUsedError',
        new ProductTagValueAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductTagValueAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductTagValueAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductTagValueAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductTagValueAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

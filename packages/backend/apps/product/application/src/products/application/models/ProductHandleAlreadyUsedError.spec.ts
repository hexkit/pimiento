import { beforeAll, describe, expect, it } from 'vitest';

import { ProductHandleAlreadyUsedError } from './ProductHandleAlreadyUsedError.js';

describe(ProductHandleAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductHandleAlreadyUsedError',
        new ProductHandleAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductHandleAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductHandleAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductHandleAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductHandleAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

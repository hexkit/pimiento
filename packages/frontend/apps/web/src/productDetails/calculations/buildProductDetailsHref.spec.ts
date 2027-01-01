import { beforeAll, describe, expect, it } from 'vitest';

import { buildProductDetailsHref } from './buildProductDetailsHref.ts';

describe(buildProductDetailsHref, () => {
  describe.each<
    [
      string,
      Parameters<typeof buildProductDetailsHref>,
      ReturnType<typeof buildProductDetailsHref>,
    ]
  >([
    [
      'two identifiers',
      ['store-id', 'product-id'],
      '/stores/store-id/products/product-id',
    ],
    [
      'identifiers with reserved characters',
      ['a/b', 'c?d'],
      '/stores/a%2Fb/products/c%3Fd',
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof buildProductDetailsHref>,
      expectedResult: ReturnType<typeof buildProductDetailsHref>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductDetailsHref(...argumentsFixture);
        });

        it('should return the path of the page', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

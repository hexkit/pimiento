import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { buildChosenProductHref } from './buildChosenProductHref.ts';

describe(buildChosenProductHref, () => {
  describe.each<[string, CartAdditionFailureCode[], string]>([
    [
      'no failures',
      [],
      `/stores/${CartFixtures.anyChoice.storeId}/products/${CartFixtures.anyChoice.productId}?variant=${CartFixtures.anyChoice.productVariantId}`,
    ],
    [
      'two failures',
      ['item-no-longer-waiting', 'product-variant-not-found'],
      `/stores/${CartFixtures.anyChoice.storeId}/products/${CartFixtures.anyChoice.productId}?variant=${CartFixtures.anyChoice.productVariantId}&addition=item-no-longer-waiting&addition=product-variant-not-found`,
    ],
  ])(
    'having %s',
    (
      _: string,
      failureCodesFixture: CartAdditionFailureCode[],
      expectedResult: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildChosenProductHref(
            CartFixtures.anyChoice,
            failureCodesFixture,
          );
        });

        it('should return the address of the product with the variant', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../productDetails/server/publishedProductHttpApi.ts'),
  () => ({ findPublishedProduct: vitest.fn() }),
);

import { type PublishedProduct } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { PublishedProductFixtures } from '../../productDetails/fixtures/PublishedProductFixtures.ts';
import { findPublishedProduct } from '../../productDetails/server/publishedProductHttpApi.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { isProductGone } from './isProductGone.ts';

describe(isProductGone, () => {
  describe.each<[string, HttpApiResult<PublishedProduct>, boolean]>([
    [
      'the product',
      { isSuccess: true, value: PublishedProductFixtures.any },
      false,
    ],
    [
      'a "product-not-found" failure',
      { code: 'product-not-found', isSuccess: false },
      true,
    ],
    [
      'a "store-not-found" failure',
      { code: 'store-not-found', isSuccess: false },
      true,
    ],
    [
      'another failure',
      { code: 'service-unavailable', isSuccess: false },
      false,
    ],
  ])(
    'when called, and findPublishedProduct() resolves %s',
    (
      _: string,
      productResultFixture: HttpApiResult<PublishedProduct>,
      expectedResult: boolean,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          findPublishedProduct as Mock<typeof findPublishedProduct>
        ).mockResolvedValueOnce(productResultFixture);

        result = await isProductGone(CartFixtures.anyChoice);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should ask for the product of the choice', () => {
        expect(findPublishedProduct).toHaveBeenCalledExactlyOnceWith(
          CartFixtures.anyChoice.storeId,
          CartFixtures.anyChoice.productId,
        );
      });

      it('should return whether it has no page', () => {
        expect(result).toBe(expectedResult);
      });
    },
  );
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../countries/server/listStoreCountries.ts'), () => ({
  listStoreCountries: vitest.fn(),
}));
vitest.mock(import('./publishedProductHttpApi.ts'), () => ({
  findPublishedProduct: vitest.fn(),
  listPublishedProductVariants: vitest.fn(),
}));

import { type PublishedProduct } from '@pimiento/backend-http';

import { listStoreCountries } from '../../countries/server/listStoreCountries.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { getProductDetails } from './getProductDetails.ts';
import {
  findPublishedProduct,
  listPublishedProductVariants,
} from './publishedProductHttpApi.ts';

describe(getProductDetails, () => {
  describe.each<
    [string, HttpApiResult<PublishedProduct>, HttpApiResult<unknown>]
  >([
    [
      'a product',
      { isSuccess: true, value: PublishedProductFixtures.any },
      { isSuccess: true, value: PublishedProductFixtures.anyDetails },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and findPublishedProduct() resolves %s',
    (
      _: string,
      productResultFixture: HttpApiResult<PublishedProduct>,
      expectedResult: HttpApiResult<unknown>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          findPublishedProduct as Mock<typeof findPublishedProduct>
        ).mockResolvedValueOnce(productResultFixture);
        (
          listPublishedProductVariants as Mock<
            typeof listPublishedProductVariants
          >
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: PublishedProductFixtures.anyVariants,
        });
        (
          listStoreCountries as Mock<typeof listStoreCountries>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: PublishedProductFixtures.anyDetails.storeCountries,
        });

        result = await getProductDetails(
          PublishedProductFixtures.any.store.id,
          PublishedProductFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should read the product, its variants and the countries of its store', () => {
        expect(findPublishedProduct).toHaveBeenCalledExactlyOnceWith(
          PublishedProductFixtures.any.store.id,
          PublishedProductFixtures.any.id,
        );
        expect(listPublishedProductVariants).toHaveBeenCalledExactlyOnceWith(
          PublishedProductFixtures.any.store.id,
          PublishedProductFixtures.any.id,
        );
        expect(listStoreCountries).toHaveBeenCalledExactlyOnceWith(
          PublishedProductFixtures.any.store.id,
        );
      });

      it('should return the details, or else the failure', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );
});

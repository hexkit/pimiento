import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductSearchResult } from '@pimiento/backend-http';
import { type IndexedProduct } from '@pimiento/backend-product-grpc';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { buildHttpProductSearchResult } from './buildHttpProductSearchResult.js';

describe(buildHttpProductSearchResult, () => {
  describe.each<[string, IndexedProduct, ProductSearchResult]>([
    [
      'a product with every field',
      IndexedProductFixtures.any,
      IndexedProductFixtures.anySearchResult,
    ],
    [
      'a product with required fields only',
      IndexedProductFixtures.withRequiredFieldsOnly,
      {
        ...IndexedProductFixtures.anySearchResult,
        description: null,
        prices: [],
        subtitle: null,
        thumbnail: null,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      indexedProductFixture: IndexedProduct,
      expected: ProductSearchResult,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpProductSearchResult(
            indexedProductFixture,
            StoreFixtures.any,
          );
        });

        it('should return the search result', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a price without an amount', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpProductSearchResult(
            {
              ...IndexedProductFixtures.any,
              lowestPrices: [{ amount: undefined, currencyCode: 'eur' }],
            },
            StoreFixtures.any,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error('The product service answered a price without an amount'),
        );
      });
    });
  });
});

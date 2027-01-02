import { beforeAll, describe, expect, it } from 'vitest';

import { type PublishedProduct as HttpPublishedProduct } from '@pimiento/backend-http';
import { type PublishedProduct } from '@pimiento/backend-product-grpc';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.js';
import { buildHttpPublishedProduct } from './buildHttpPublishedProduct.js';

describe(buildHttpPublishedProduct, () => {
  describe.each<[string, PublishedProduct, HttpPublishedProduct]>([
    [
      'a product with every field',
      PublishedProductFixtures.any,
      PublishedProductFixtures.anyHttp,
    ],
    [
      'a product with required fields only',
      PublishedProductFixtures.withRequiredFieldsOnly,
      {
        ...PublishedProductFixtures.anyHttp,
        description: null,
        images: [],
        isShippable: false,
        options: [],
        subtitle: null,
        thumbnail: null,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      publishedProductFixture: PublishedProduct,
      expected: HttpPublishedProduct,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpPublishedProduct(
            publishedProductFixture,
            StoreFixtures.any,
          );
        });

        it('should return the published product with its store', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

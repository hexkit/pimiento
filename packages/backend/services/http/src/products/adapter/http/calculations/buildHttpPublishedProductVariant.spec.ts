import { beforeAll, describe, expect, it } from 'vitest';

import { type PublishedProductVariant as HttpPublishedProductVariant } from '@pimiento/backend-http';
import { type PublishedProductVariant } from '@pimiento/backend-product-grpc';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.js';
import { buildHttpPublishedProductVariant } from './buildHttpPublishedProductVariant.js';

describe(buildHttpPublishedProductVariant, () => {
  describe.each<[string, PublishedProductVariant, HttpPublishedProductVariant]>(
    [
      [
        'a variant with every field',
        PublishedProductFixtures.anyVariant,
        PublishedProductFixtures.anyHttpVariant,
      ],
      [
        'a variant without a thumbnail or prices',
        {
          ...PublishedProductFixtures.anyVariant,
          lowestPrices: [],
          thumbnail: undefined,
        },
        {
          ...PublishedProductFixtures.anyHttpVariant,
          prices: [],
          thumbnail: null,
        },
      ],
    ],
  )(
    'having %s',
    (
      _: string,
      publishedProductVariantFixture: PublishedProductVariant,
      expected: HttpPublishedProductVariant,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpPublishedProductVariant(
            publishedProductVariantFixture,
          );
        });

        it('should return the variant', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { buildPrices } from '../../prices/calculations/buildPrices.js';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { SeedProductFixtures } from '../fixtures/SeedProductFixtures.js';
import { buildProductVariants } from './buildProductVariants.js';

describe(buildProductVariants, () => {
  describe('having a product with options', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductVariants(SeedProductFixtures.any, [
          ProductOptionFixtures.withTitleColor,
          ProductOptionFixtures.withTitleVolume,
        ]);
      });

      it('should return one variant per combination of values', () => {
        const priceSet: unknown = {
          prices: buildPrices(SeedProductFixtures.any.centsByCurrency),
        };

        expect(result).toStrictEqual([
          {
            imageIds: [],
            optionValueIds: ['forest-id', '32-l-id'],
            priceSet,
            rank: 0,
            sku: 'PACK-FOREST-32L',
            title: 'Forest / 32 L',
          },
          {
            imageIds: [],
            optionValueIds: ['forest-id', '45-l-id'],
            priceSet,
            rank: 1,
            sku: 'PACK-FOREST-45L',
            title: 'Forest / 45 L',
          },
          {
            imageIds: [],
            optionValueIds: ['navy-id', '32-l-id'],
            priceSet,
            rank: 2,
            sku: 'PACK-NAVYBLUE-32L',
            title: 'Navy Blue / 32 L',
          },
          {
            imageIds: [],
            optionValueIds: ['navy-id', '45-l-id'],
            priceSet,
            rank: 3,
            sku: 'PACK-NAVYBLUE-45L',
            title: 'Navy Blue / 45 L',
          },
        ]);
      });
    });
  });

  describe('having a product without options', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductVariants(SeedProductFixtures.withoutOptions, []);
      });

      it('should return one default variant', () => {
        expect(result).toStrictEqual([
          {
            imageIds: [],
            optionValueIds: [],
            priceSet: {
              prices: buildPrices(SeedProductFixtures.any.centsByCurrency),
            },
            rank: 0,
            sku: 'PACK',
            title: 'Default',
          },
        ]);
      });
    });
  });
});

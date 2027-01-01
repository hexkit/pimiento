import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ProductStatus } from '../../../../products/domain/models/ProductStatus.js';
import { type ProductVariantFindFilters } from '../../../application/models/ProductVariantFindFilters.js';
import { ProductVariantWhereInputFromFindFiltersBuilder } from './ProductVariantWhereInputFromFindFiltersBuilder.js';

describe(ProductVariantWhereInputFromFindFiltersBuilder, () => {
  let builder: ProductVariantWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ProductVariantWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ProductVariantFindFilters, Prisma.ProductVariantWhereInput]
    >([
      ['no filters', {}, {}],
      [
        'every filter',
        {
          ids: ['a'],
          productIds: ['b'],
          productStatuses: [ProductStatus.published],
          storeIds: ['c'],
        },
        {
          id: { in: ['a'] },
          product: { status: { in: [ProductStatus.published] } },
          product_id: { in: ['b'] },
          store_id: { in: ['c'] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ProductVariantFindFilters,
        expected: Prisma.ProductVariantWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(filtersFixture);
          });

          it('should return the expected value', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});

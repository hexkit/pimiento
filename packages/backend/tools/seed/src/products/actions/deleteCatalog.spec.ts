import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deleteCatalog } from './deleteCatalog.js';

interface EntityClientMocks {
  deleteMany: Mock;
  findMany: Mock;
}

function buildEntityClientMocks(
  responseProperty: string,
  id: string,
): EntityClientMocks {
  return {
    deleteMany: GrpcUnaryMethodFixtures.withResponses({}),
    findMany: GrpcUnaryMethodFixtures.withResponses({
      [responseProperty]: [{ id }],
    }),
  };
}

describe(deleteCatalog, () => {
  describe('when called', () => {
    let productCategoryMocks: EntityClientMocks;
    let productMocks: EntityClientMocks;
    let productOptionMocks: EntityClientMocks;
    let productTagMocks: EntityClientMocks;
    let productTypeMocks: EntityClientMocks;

    beforeAll(async () => {
      productCategoryMocks = buildEntityClientMocks(
        'productCategories',
        'category-id',
      );
      productMocks = buildEntityClientMocks('products', 'product-id');
      productOptionMocks = buildEntityClientMocks(
        'productOptions',
        'option-id',
      );
      productTagMocks = buildEntityClientMocks('productTags', 'tag-id');
      productTypeMocks = buildEntityClientMocks('productTypes', 'type-id');

      await deleteCatalog(
        {
          product: productMocks,
          productCategory: productCategoryMocks,
          productOption: productOptionMocks,
          productTag: productTagMocks,
          productType: productTypeMocks,
        } as unknown as GrpcClients,
        'store-id',
      );
    });

    it('should find only what the store has', () => {
      const expected: unknown[] = [
        { filters: { ids: [], storeIds: ['store-id'] } },
      ];

      expect(readRequests(productMocks.findMany)).toStrictEqual([
        { filters: { ids: [], statuses: [], storeIds: ['store-id'] } },
      ]);
      expect(readRequests(productCategoryMocks.findMany)).toStrictEqual([
        {
          filters: {
            ids: [],
            parentCategoryIds: [],
            productIds: [],
            storeIds: ['store-id'],
          },
        },
      ]);
      expect(readRequests(productOptionMocks.findMany)).toStrictEqual(expected);
      expect(readRequests(productTagMocks.findMany)).toStrictEqual([
        { filters: { ids: [], productIds: [], storeIds: ['store-id'] } },
      ]);
      expect(readRequests(productTypeMocks.findMany)).toStrictEqual(expected);
    });

    it('should delete the products before it reads their options', () => {
      expect(readRequests(productMocks.deleteMany)).toStrictEqual([
        { ids: ['product-id'], storeId: 'store-id' },
      ]);
      expect(productMocks.deleteMany).toHaveBeenCalledBefore(
        productOptionMocks.findMany,
      );
    });

    it('should delete the categories, options, tags and types', () => {
      expect(readRequests(productCategoryMocks.deleteMany)).toStrictEqual([
        { ids: ['category-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(productOptionMocks.deleteMany)).toStrictEqual([
        { ids: ['option-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(productTagMocks.deleteMany)).toStrictEqual([
        { ids: ['tag-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(productTypeMocks.deleteMany)).toStrictEqual([
        { ids: ['type-id'], storeId: 'store-id' },
      ]);
    });
  });
});

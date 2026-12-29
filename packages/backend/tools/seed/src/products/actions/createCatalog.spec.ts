import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./createProductCategories.js'));
vitest.mock(import('./createProductVariants.js'));

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { buildProduct } from '../calculations/buildProduct.js';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { SeedProductFixtures } from '../fixtures/SeedProductFixtures.js';
import { type SeedCatalog } from '../models/SeedCatalog.js';
import { createCatalog } from './createCatalog.js';
import { createProductCategories } from './createProductCategories.js';
import { createProductVariants } from './createProductVariants.js';

const CATALOG_FIXTURE: SeedCatalog = {
  categories: [{ children: [], handle: 'backpacks', name: 'Backpacks' }],
  products: [SeedProductFixtures.any],
  sharedOptions: [{ title: 'Color', values: ['Forest', 'Navy Blue'] }],
  tags: ['recycled'],
  types: ['Equipment'],
};

describe(createCatalog, () => {
  describe('when called', () => {
    let categoryIdByHandleFixture: Map<string, string>;
    let createManyProductMock: Mock;
    let createManyProductOptionMock: Mock;
    let createManyProductTagMock: Mock;
    let createManyProductTypeMock: Mock;
    let grpcClientsFixture: GrpcClients;
    let productsFixture: unknown[];
    let shippingProfileIdByNameFixture: Map<string, string>;
    let taxClassIdByNameFixture: Map<string, string>;

    beforeAll(async () => {
      categoryIdByHandleFixture = new Map([['backpacks', 'category-id']]);
      productsFixture = [{ handle: 'switchback-pack', id: 'product-id' }];
      shippingProfileIdByNameFixture = new Map([['Bulky goods', 'profile-id']]);
      taxClassIdByNameFixture = new Map([['Bags', 'tax-class-id']]);

      createManyProductMock = GrpcUnaryMethodFixtures.withResponses({
        products: productsFixture,
      });
      createManyProductOptionMock = GrpcUnaryMethodFixtures.withResponses({
        productOptions: [ProductOptionFixtures.withTitleColor],
      });
      createManyProductTagMock = GrpcUnaryMethodFixtures.withResponses({
        productTags: [{ id: 'tag-id', value: 'recycled' }],
      });
      createManyProductTypeMock = GrpcUnaryMethodFixtures.withResponses({
        productTypes: [{ id: 'type-id', value: 'Equipment' }],
      });
      grpcClientsFixture = {
        product: { createMany: createManyProductMock },
        productOption: { createMany: createManyProductOptionMock },
        productTag: { createMany: createManyProductTagMock },
        productType: { createMany: createManyProductTypeMock },
      } as unknown as GrpcClients;

      vitest
        .mocked(createProductCategories)
        .mockResolvedValueOnce(categoryIdByHandleFixture);

      await createCatalog(
        grpcClientsFixture,
        'store-id',
        CATALOG_FIXTURE,
        shippingProfileIdByNameFixture,
        taxClassIdByNameFixture,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should create the shared options, the tags and the types', () => {
      expect(readRequests(createManyProductOptionMock)).toStrictEqual([
        {
          productOptions: [{ title: 'Color', values: ['Forest', 'Navy Blue'] }],
          storeId: 'store-id',
        },
      ]);
      expect(readRequests(createManyProductTagMock)).toStrictEqual([
        { productTags: [{ value: 'recycled' }], storeId: 'store-id' },
      ]);
      expect(readRequests(createManyProductTypeMock)).toStrictEqual([
        { productTypes: [{ value: 'Equipment' }], storeId: 'store-id' },
      ]);
    });

    it('should create the categories', () => {
      expect(createProductCategories).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        CATALOG_FIXTURE.categories,
        taxClassIdByNameFixture,
      );
    });

    it('should create the products with their references resolved', () => {
      expect(readRequests(createManyProductMock)).toStrictEqual([
        {
          products: [
            buildProduct(SeedProductFixtures.any, {
              categoryIdByHandle: categoryIdByHandleFixture,
              sharedOptionByTitle: new Map([
                ['Color', ProductOptionFixtures.withTitleColor],
              ]),
              shippingProfileIdByName: shippingProfileIdByNameFixture,
              tagIdByValue: new Map([['recycled', 'tag-id']]),
              typeIdByValue: new Map([['Equipment', 'type-id']]),
            }),
          ],
          storeId: 'store-id',
        },
      ]);
    });

    it('should create the variants of the products', () => {
      expect(createProductVariants).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        CATALOG_FIXTURE.products,
        productsFixture,
      );
    });
  });
});

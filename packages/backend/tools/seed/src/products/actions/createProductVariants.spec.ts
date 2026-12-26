import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { type Product } from '@pimiento/backend-product-grpc';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { buildProductVariants } from '../calculations/buildProductVariants.js';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { SeedProductFixtures } from '../fixtures/SeedProductFixtures.js';
import { createProductVariants } from './createProductVariants.js';

describe(createProductVariants, () => {
  describe('when called', () => {
    let createManyMock: Mock;
    let findManyMock: Mock;

    beforeAll(async () => {
      createManyMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyMock = GrpcUnaryMethodFixtures.withResponses({
        productOptions: [
          ProductOptionFixtures.withTitleVolume,
          ProductOptionFixtures.withTitleColor,
        ],
      });

      await createProductVariants(
        {
          productOption: { findMany: findManyMock },
          productVariant: { createMany: createManyMock },
        } as unknown as GrpcClients,
        'store-id',
        [SeedProductFixtures.any],
        [
          {
            handle: SeedProductFixtures.any.handle,
            id: 'product-id',
            options: [
              { optionId: 'color-option-id', valueIds: [] },
              { optionId: 'volume-option-id', valueIds: [] },
            ],
          },
        ] as unknown as Product[],
      );
    });

    it('should find the options of the store', () => {
      expect(readRequests(findManyMock)).toStrictEqual([
        { filters: { ids: [], storeIds: ['store-id'] } },
      ]);
    });

    it('should create the variants of the product', () => {
      expect(readRequests(createManyMock)).toStrictEqual([
        {
          productId: 'product-id',
          productVariants: buildProductVariants(SeedProductFixtures.any, [
            ProductOptionFixtures.withTitleColor,
            ProductOptionFixtures.withTitleVolume,
          ]),
          storeId: 'store-id',
        },
      ]);
    });
  });
});

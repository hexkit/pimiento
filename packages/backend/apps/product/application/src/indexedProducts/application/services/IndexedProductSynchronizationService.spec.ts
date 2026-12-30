import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { PriceFixtures } from '../../../priceDirectory/application/fixtures/PriceFixtures.js';
import { type PriceDirectoryOutputPort } from '../../../priceDirectory/application/ports/PriceDirectoryOutputPort.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import { type ProductPersistenceOutputPort } from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { ProductVariantFixtures } from '../../../productVariants/application/fixtures/ProductVariantFixtures.js';
import { ProductVariantFindQuery } from '../../../productVariants/application/models/ProductVariantFindQuery.js';
import { type ProductVariantPersistenceOutputPort } from '../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { type IndexedProductPersistenceOutputPort } from '../ports/IndexedProductPersistenceOutputPort.js';
import { type SnapshotVersionOutputPort } from '../ports/SnapshotVersionOutputPort.js';
import { IndexedProductSynchronizationService } from './IndexedProductSynchronizationService.js';

const PRODUCTS_PER_SNAPSHOT: number = 100;
const VERSION_FIXTURE: number = 7;

describe(IndexedProductSynchronizationService, () => {
  let indexMock: Mocked<IndexedProductPersistenceOutputPort>;
  let priceDirectoryMock: Mocked<PriceDirectoryOutputPort>;
  let productPersistenceMock: Mocked<ProductPersistenceOutputPort>;
  let variantPersistenceMock: Mocked<ProductVariantPersistenceOutputPort>;
  let versionMock: Mocked<SnapshotVersionOutputPort>;
  let service: IndexedProductSynchronizationService;

  beforeAll(() => {
    indexMock = {
      applySnapshot: vitest.fn(),
      deleteOlderThan: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    priceDirectoryMock = { findByPriceSets: vitest.fn() };
    productPersistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    variantPersistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    versionMock = { take: vitest.fn() };

    service = new IndexedProductSynchronizationService(
      indexMock,
      priceDirectoryMock,
      productPersistenceMock,
      variantPersistenceMock,
      versionMock,
    );
  });

  describe('.synchronizeMany', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await service.synchronizeMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not write to the index', () => {
          expect(indexMock.applySnapshot).not.toHaveBeenCalled();
        });
      });
    });

    describe('having the id of a published product with two variants', () => {
      describe('when called', () => {
        beforeAll(async () => {
          versionMock.take.mockResolvedValueOnce(VERSION_FIXTURE);
          productPersistenceMock.findMany.mockResolvedValueOnce([
            ProductFixtures.any,
          ]);
          variantPersistenceMock.findMany.mockResolvedValueOnce([
            ProductVariantFixtures.any,
            ProductVariantFixtures.withRequiredFieldsOnly,
          ]);
          priceDirectoryMock.findByPriceSets.mockResolvedValueOnce([
            PriceFixtures.any,
            PriceFixtures.lowerOfAnotherVariant,
          ]);

          await service.synchronizeMany([ProductFixtures.any.id]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should take the version before reading the products', () => {
          expect(versionMock.take).toHaveBeenCalledBefore(
            productPersistenceMock.findMany,
          );
        });

        it('should find the published products', () => {
          expect(
            productPersistenceMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [ProductFixtures.any.id],
                statuses: [ProductStatus.published],
              },
            }),
          );
        });

        it('should find the variants of the products', () => {
          expect(
            variantPersistenceMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: { productIds: [ProductFixtures.any.id] },
            }),
          );
        });

        it('should find the prices of the variants', () => {
          expect(
            priceDirectoryMock.findByPriceSets,
          ).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.priceSetId,
            ProductVariantFixtures.withRequiredFieldsOnly.priceSetId,
          ]);
        });

        it('should index the product with its lowest price', () => {
          expect(indexMock.applySnapshot).toHaveBeenCalledExactlyOnceWith({
            indexedProducts: [
              {
                ...IndexedProductFixtures.any,
                lowestPrices: [
                  {
                    currencyCode:
                      PriceFixtures.lowerOfAnotherVariant.currencyCode,
                    decimals: PriceFixtures.lowerOfAnotherVariant.decimals,
                    value: PriceFixtures.lowerOfAnotherVariant.value,
                  },
                ],
              },
            ],
            productIds: [ProductFixtures.any.id],
            version: VERSION_FIXTURE,
          });
        });
      });
    });

    describe.each<[string, Partial<Product>, string | null]>([
      [
        'images and no thumbnail',
        { thumbnail: null },
        'https://cdn.example.com/front.png',
      ],
      ['neither images nor thumbnail', { images: [], thumbnail: null }, null],
    ])(
      'having the id of a published product without prices, with %s',
      (
        _: string,
        changesFixture: Partial<Product>,
        expectedThumbnail: string | null,
      ) => {
        describe('when called', () => {
          beforeAll(async () => {
            versionMock.take.mockResolvedValueOnce(VERSION_FIXTURE);
            productPersistenceMock.findMany.mockResolvedValueOnce([
              { ...ProductFixtures.any, ...changesFixture },
            ]);
            variantPersistenceMock.findMany.mockResolvedValueOnce([]);
            priceDirectoryMock.findByPriceSets.mockResolvedValueOnce([]);

            await service.synchronizeMany([ProductFixtures.any.id]);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should index the product without prices', () => {
            expect(indexMock.applySnapshot).toHaveBeenCalledExactlyOnceWith({
              indexedProducts: [
                {
                  ...IndexedProductFixtures.any,
                  lowestPrices: [],
                  thumbnail: expectedThumbnail,
                },
              ],
              productIds: [ProductFixtures.any.id],
              version: VERSION_FIXTURE,
            });
          });
        });
      },
    );

    describe('having the id of a product that is not published', () => {
      describe('when called', () => {
        beforeAll(async () => {
          versionMock.take.mockResolvedValueOnce(VERSION_FIXTURE);
          productPersistenceMock.findMany.mockResolvedValueOnce([]);
          priceDirectoryMock.findByPriceSets.mockResolvedValueOnce([]);

          await service.synchronizeMany([ProductFixtures.any.id]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find variants', () => {
          expect(variantPersistenceMock.findMany).not.toHaveBeenCalled();
        });

        it('should apply a snapshot without the product', () => {
          expect(indexMock.applySnapshot).toHaveBeenCalledExactlyOnceWith({
            indexedProducts: [],
            productIds: [ProductFixtures.any.id],
            version: VERSION_FIXTURE,
          });
        });
      });
    });

    describe('having more ids than a snapshot holds', () => {
      describe('when called', () => {
        let idsFixture: string[];

        beforeAll(async () => {
          idsFixture = Array.from(
            { length: PRODUCTS_PER_SNAPSHOT + 1 },
            (_: unknown, index: number): string => `id-${index.toString()}`,
          );
          versionMock.take
            .mockResolvedValueOnce(VERSION_FIXTURE)
            .mockResolvedValueOnce(VERSION_FIXTURE + 1);
          productPersistenceMock.findMany.mockResolvedValue([]);
          priceDirectoryMock.findByPriceSets.mockResolvedValue([]);

          await service.synchronizeMany(idsFixture);
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should apply two snapshots', () => {
          expect(indexMock.applySnapshot.mock.calls).toStrictEqual([
            [
              {
                indexedProducts: [],
                productIds: idsFixture.slice(0, PRODUCTS_PER_SNAPSHOT),
                version: VERSION_FIXTURE,
              },
            ],
            [
              {
                indexedProducts: [],
                productIds: idsFixture.slice(PRODUCTS_PER_SNAPSHOT),
                version: VERSION_FIXTURE + 1,
              },
            ],
          ]);
        });
      });
    });
  });
});

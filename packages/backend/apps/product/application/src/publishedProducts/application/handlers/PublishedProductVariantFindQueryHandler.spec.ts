import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { PriceFixtures } from '../../../priceDirectory/application/fixtures/PriceFixtures.js';
import { type Price } from '../../../priceDirectory/application/models/Price.js';
import { type PriceDirectoryOutputPort } from '../../../priceDirectory/application/ports/PriceDirectoryOutputPort.js';
import { type LowestPrice } from '../../../prices/domain/models/LowestPrice.js';
import { PriceServiceUnavailableError } from '../../../priceSets/application/models/PriceServiceUnavailableError.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { ProductVariantFixtures } from '../../../productVariants/application/fixtures/ProductVariantFixtures.js';
import { ProductVariantFindQuery } from '../../../productVariants/application/models/ProductVariantFindQuery.js';
import { type ProductVariantPersistenceOutputPort } from '../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { PublishedProductVariantFindQueryFixtures } from '../fixtures/PublishedProductVariantFindQueryFixtures.js';
import { PublishedProductVariantFixtures } from '../fixtures/PublishedProductVariantFixtures.js';
import { type PublishedProductVariantFindFilters } from '../models/PublishedProductVariantFindFilters.js';
import { PublishedProductVariantFindQuery } from '../models/PublishedProductVariantFindQuery.js';
import { PublishedProductVariantFindQueryHandler } from './PublishedProductVariantFindQueryHandler.js';

describe(PublishedProductVariantFindQueryHandler, () => {
  let priceDirectoryOutputPortMock: Mocked<PriceDirectoryOutputPort>;
  let productVariantPersistenceOutputPortMock: Mocked<ProductVariantPersistenceOutputPort>;
  let publishedProductVariantFindQueryHandler: PublishedProductVariantFindQueryHandler;

  beforeAll(() => {
    priceDirectoryOutputPortMock = { findByPriceSets: vitest.fn() };
    productVariantPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    publishedProductVariantFindQueryHandler =
      new PublishedProductVariantFindQueryHandler(
        priceDirectoryOutputPortMock,
        productVariantPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having a query with identifiers that are not UUIDs', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ProductVariantFixtures.any],
          );
          priceDirectoryOutputPortMock.findByPriceSets.mockResolvedValueOnce([
            PriceFixtures.any,
          ]);

          result = await publishedProductVariantFindQueryHandler.handle(
            new PublishedProductVariantFindQuery({
              filters: {
                ids: ['not-a-uuid', ProductVariantFixtures.any.id],
                productIds: [
                  'not-a-uuid',
                  ProductVariantFixtures.any.productId,
                ],
                storeIds: ['not-a-uuid', ProductVariantFixtures.any.storeId],
              },
              pagination:
                PublishedProductVariantFindQueryFixtures.any.pagination,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find only variants of published products', () => {
          expect(
            productVariantPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: {
                ids: [ProductVariantFixtures.any.id],
                productIds: [ProductVariantFixtures.any.productId],
                productStatuses: [ProductStatus.published],
                storeIds: [ProductVariantFixtures.any.storeId],
              },
              pagination:
                PublishedProductVariantFindQueryFixtures.any.pagination,
            }),
          );
        });

        it('should find the prices of the variants', () => {
          expect(
            priceDirectoryOutputPortMock.findByPriceSets,
          ).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.priceSetId,
          ]);
        });

        it('should return the variants', () => {
          expect(result).toStrictEqual([PublishedProductVariantFixtures.any]);
        });
      });
    });

    describe.each<[string, Price[], LowestPrice[]]>([
      ['no prices', [], []],
      [
        'several prices in one currency',
        [
          { ...PriceFixtures.any, value: 1200n },
          { ...PriceFixtures.any, value: 900n },
        ],
        [{ currencyCode: 'eur', decimals: 2, value: 900n }],
      ],
      [
        'the price of another variant',
        [PriceFixtures.any, PriceFixtures.lowerOfAnotherVariant],
        PublishedProductVariantFixtures.any.lowestPrices,
      ],
    ])(
      'having a variant with %s',
      (
        _: string,
        pricesFixture: Price[],
        expectedLowestPrices: LowestPrice[],
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productVariantPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              [ProductVariantFixtures.any],
            );
            priceDirectoryOutputPortMock.findByPriceSets.mockResolvedValueOnce(
              pricesFixture,
            );

            result = await publishedProductVariantFindQueryHandler.handle(
              PublishedProductVariantFindQueryFixtures.any,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should return the variant with its lowest price in each currency', () => {
            expect(result).toStrictEqual([
              {
                ...PublishedProductVariantFixtures.any,
                lowestPrices: expectedLowestPrices,
              },
            ]);
          });
        });
      },
    );

    describe('when called, and the price service cannot be reached', () => {
      let errorFixture: PriceServiceUnavailableError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new PriceServiceUnavailableError();
        productVariantPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
          ProductVariantFixtures.any,
        ]);
        priceDirectoryOutputPortMock.findByPriceSets.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await publishedProductVariantFindQueryHandler.handle(
            PublishedProductVariantFindQueryFixtures.any,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });

    describe.each<[string, PublishedProductVariantFindFilters]>([
      ['ids', { ids: ['not-a-uuid'] }],
      ['productIds', { productIds: ['not-a-uuid'] }],
      ['storeIds', { storeIds: ['not-a-uuid'] }],
    ])(
      'having only %s that are not UUIDs',
      (_: string, filtersFixture: PublishedProductVariantFindFilters) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            result = await publishedProductVariantFindQueryHandler.handle(
              new PublishedProductVariantFindQuery({ filters: filtersFixture }),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not find variants', () => {
            expect(
              productVariantPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });

          it('should return an empty list', () => {
            expect(result).toStrictEqual([]);
          });
        });
      },
    );

    describe('having an invalid pagination', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await publishedProductVariantFindQueryHandler.handle(
              new PublishedProductVariantFindQuery({
                filters: {},
                pagination: { page: 0, pageSize: 5 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductFindQueryInvalidError', () => {
          expect(ProductFindQueryInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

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
import { ProductOptionFixtures } from '../../../productOptions/application/fixtures/ProductOptionFixtures.js';
import { ProductOptionFindQuery } from '../../../productOptions/application/models/ProductOptionFindQuery.js';
import { type ProductOptionPersistenceOutputPort } from '../../../productOptions/application/ports/ProductOptionPersistenceOutputPort.js';
import { type ProductOption } from '../../../productOptions/domain/models/ProductOption.js';
import { type ProductOptionValue } from '../../../productOptions/domain/models/ProductOptionValue.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import { type ProductPersistenceOutputPort } from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { type PublishedProduct } from '../../domain/models/PublishedProduct.js';
import { PublishedProductFindQueryFixtures } from '../fixtures/PublishedProductFindQueryFixtures.js';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.js';
import { PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';
import { PublishedProductFindQueryHandler } from './PublishedProductFindQueryHandler.js';

const [SMALL_VALUE, MEDIUM_VALUE]: ProductOptionValue[] =
  ProductOptionFixtures.any.values;

describe(PublishedProductFindQueryHandler, () => {
  let productOptionPersistenceOutputPortMock: Mocked<ProductOptionPersistenceOutputPort>;
  let productPersistenceOutputPortMock: Mocked<ProductPersistenceOutputPort>;
  let publishedProductFindQueryHandler: PublishedProductFindQueryHandler;

  beforeAll(() => {
    productOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    productPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    publishedProductFindQueryHandler = new PublishedProductFindQueryHandler(
      productOptionPersistenceOutputPortMock,
      productPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a query with identifiers that are not UUIDs', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ProductFixtures.any,
          ]);
          productOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ProductOptionFixtures.any],
          );

          result = await publishedProductFindQueryHandler.handle(
            new PublishedProductFindQuery({
              filters: {
                ids: ['not-a-uuid', ProductFixtures.any.id],
                storeIds: ['not-a-uuid', ProductFixtures.any.storeId],
              },
              pagination: PublishedProductFindQueryFixtures.any.pagination,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find only published products', () => {
          expect(
            productPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [ProductFixtures.any.id],
                statuses: [ProductStatus.published],
                storeIds: [ProductFixtures.any.storeId],
              },
              pagination: PublishedProductFindQueryFixtures.any.pagination,
            }),
          );
        });

        it('should find the options of the products', () => {
          expect(
            productOptionPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
            }),
          );
        });

        it('should return the published products', () => {
          expect(result).toStrictEqual([PublishedProductFixtures.any]);
        });
      });
    });

    describe.each<
      [string, Partial<Product>, ProductOption[], Partial<PublishedProduct>]
    >([
      [
        'some of the values of an option',
        {
          options: [
            {
              optionId: ProductOptionFixtures.any.id,
              valueIds: [(MEDIUM_VALUE as ProductOptionValue).id],
            },
          ],
        },
        [ProductOptionFixtures.any],
        {
          options: [
            {
              id: ProductOptionFixtures.any.id,
              title: ProductOptionFixtures.any.title,
              values: [MEDIUM_VALUE as ProductOptionValue],
            },
          ],
        },
      ],
      [
        'options in another order than they are found in',
        {
          options: [
            {
              optionId: ProductOptionFixtures.withIsExclusiveTrue.id,
              valueIds: [],
            },
            {
              optionId: ProductOptionFixtures.any.id,
              valueIds: [(SMALL_VALUE as ProductOptionValue).id],
            },
          ],
        },
        [ProductOptionFixtures.any, ProductOptionFixtures.withIsExclusiveTrue],
        {
          options: [
            {
              id: ProductOptionFixtures.withIsExclusiveTrue.id,
              title: ProductOptionFixtures.withIsExclusiveTrue.title,
              values: [],
            },
            {
              id: ProductOptionFixtures.any.id,
              title: ProductOptionFixtures.any.title,
              values: [SMALL_VALUE as ProductOptionValue],
            },
          ],
        },
      ],
      ['an option that was deleted meanwhile', {}, [], { options: [] }],
      [
        'no shipping profile',
        { shippingProfileId: null },
        [ProductOptionFixtures.any],
        { isShippable: false },
      ],
    ])(
      'having a product with %s',
      (
        _: string,
        productChangesFixture: Partial<Product>,
        productOptionsFixture: ProductOption[],
        expectedChanges: Partial<PublishedProduct>,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
              { ...ProductFixtures.any, ...productChangesFixture },
            ]);
            productOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              productOptionsFixture,
            );

            result = await publishedProductFindQueryHandler.handle(
              PublishedProductFindQueryFixtures.any,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should return the published product', () => {
            expect(result).toStrictEqual([
              { ...PublishedProductFixtures.any, ...expectedChanges },
            ]);
          });
        });
      },
    );

    describe('having a product without options', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            { ...ProductFixtures.any, options: [] },
          ]);

          result = await publishedProductFindQueryHandler.handle(
            PublishedProductFindQueryFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find options', () => {
          expect(
            productOptionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return the published product', () => {
          expect(result).toStrictEqual([
            { ...PublishedProductFixtures.any, options: [] },
          ]);
        });
      });
    });

    describe.each<[string, PublishedProductFindQuery]>([
      [
        'ids',
        new PublishedProductFindQuery({
          filters: { ids: ['not-a-uuid'] },
          pagination: PublishedProductFindQueryFixtures.any.pagination,
        }),
      ],
      [
        'storeIds',
        new PublishedProductFindQuery({
          filters: { storeIds: ['not-a-uuid'] },
          pagination: PublishedProductFindQueryFixtures.any.pagination,
        }),
      ],
    ])(
      'having only %s that are not UUIDs',
      (_: string, queryFixture: PublishedProductFindQuery) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            result =
              await publishedProductFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not find products', () => {
            expect(
              productPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });

          it('should return an empty list', () => {
            expect(result).toStrictEqual([]);
          });
        });
      },
    );

    describe('having a page that is too large', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await publishedProductFindQueryHandler.handle(
              new PublishedProductFindQuery({
                filters: PublishedProductFindQueryFixtures.any.filters,
                pagination: { page: 1, pageSize: 6 },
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

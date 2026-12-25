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
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import { type ProductVariantPersistenceOutputPort } from '../ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantFindQueryHandler } from './ProductVariantFindQueryHandler.js';

describe(ProductVariantFindQueryHandler, () => {
  let productVariantPersistenceOutputPortMock: Mocked<ProductVariantPersistenceOutputPort>;
  let productVariantFindQueryHandler: ProductVariantFindQueryHandler;

  beforeAll(() => {
    productVariantPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productVariantFindQueryHandler = new ProductVariantFindQueryHandler(
      productVariantPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ProductVariantFindQuery, ProductVariantFindQuery]>([
      [
        'no filters',
        new ProductVariantFindQuery({ filters: {} }),
        new ProductVariantFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ProductVariantFindQuery({
          filters: { ids: [ProductVariantFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ProductVariantFindQuery({
          filters: { ids: [ProductVariantFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ProductVariantFindQuery({
          filters: { ids: ['not-a-uuid', ProductVariantFixtures.any.id] },
        }),
        new ProductVariantFindQuery({
          filters: { ids: [ProductVariantFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ProductVariantFindQuery({
          filters: {
            storeIds: ['not-a-uuid', ProductVariantFixtures.any.storeId],
          },
        }),
        new ProductVariantFindQuery({
          filters: { storeIds: [ProductVariantFixtures.any.storeId] },
        }),
      ],
      [
        'productIds, one of them not a UUID',
        new ProductVariantFindQuery({
          filters: {
            productIds: ['not-a-uuid', ProductVariantFixtures.any.productId],
          },
        }),
        new ProductVariantFindQuery({
          filters: { productIds: [ProductVariantFixtures.any.productId] },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ProductVariantFindQuery,
        expectedQuery: ProductVariantFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ProductVariant[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ProductVariantFixtures.any];

            productVariantPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await productVariantFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productVariantPersistenceOutputPort.findMany()', () => {
            expect(
              productVariantPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ProductVariantFindQuery]>([
      [
        'an empty id list',
        new ProductVariantFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new ProductVariantFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only productIds that are not UUIDs',
        new ProductVariantFindQuery({
          filters: { productIds: ['not-a-uuid'] },
        }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ProductVariantFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductVariantFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productVariantFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productVariantPersistenceOutputPort.findMany()', () => {
          expect(
            productVariantPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ProductVariantFindQuery]>([
      [
        'an invalid pagination',
        new ProductVariantFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
    ])('having %s', (_: string, queryFixture: ProductVariantFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productVariantFindQueryHandler.handle(queryFixture);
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

        it('should not call productVariantPersistenceOutputPort.findMany()', () => {
          expect(
            productVariantPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

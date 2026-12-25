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
import { type Product } from '../../domain/models/Product.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { type ProductPersistenceOutputPort } from '../ports/ProductPersistenceOutputPort.js';
import { ProductFindQueryHandler } from './ProductFindQueryHandler.js';

describe(ProductFindQueryHandler, () => {
  let productPersistenceOutputPortMock: Mocked<ProductPersistenceOutputPort>;
  let productFindQueryHandler: ProductFindQueryHandler;

  beforeAll(() => {
    productPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productFindQueryHandler = new ProductFindQueryHandler(
      productPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ProductFindQuery, ProductFindQuery]>([
      [
        'no filters',
        new ProductFindQuery({ filters: {} }),
        new ProductFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ProductFindQuery({
          filters: { ids: [ProductFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ProductFindQuery({
          filters: { ids: [ProductFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ProductFindQuery({
          filters: { ids: ['not-a-uuid', ProductFixtures.any.id] },
        }),
        new ProductFindQuery({
          filters: { ids: [ProductFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ProductFindQuery({
          filters: {
            storeIds: ['not-a-uuid', ProductFixtures.any.storeId],
          },
        }),
        new ProductFindQuery({
          filters: { storeIds: [ProductFixtures.any.storeId] },
        }),
      ],
      [
        'a title surrounded by spaces',
        new ProductFindQuery({ filters: { titleLike: '  Summ  ' } }),
        new ProductFindQuery({ filters: { titleLike: 'Summ' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ProductFindQuery,
        expectedQuery: ProductFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: Product[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ProductFixtures.any];

            productPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await productFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productPersistenceOutputPort.findMany()', () => {
            expect(
              productPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ProductFindQuery]>([
      ['an empty id list', new ProductFindQuery({ filters: { ids: [] } })],
      [
        'only ids that are not UUIDs',
        new ProductFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ProductFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productPersistenceOutputPort.findMany()', () => {
          expect(
            productPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ProductFindQuery]>([
      [
        'an invalid pagination',
        new ProductFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a title of fewer than 3 characters',
        new ProductFindQuery({ filters: { titleLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productFindQueryHandler.handle(queryFixture);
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

        it('should not call productPersistenceOutputPort.findMany()', () => {
          expect(
            productPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

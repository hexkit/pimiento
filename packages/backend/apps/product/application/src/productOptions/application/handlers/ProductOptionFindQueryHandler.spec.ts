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
import { type ProductOption } from '../../domain/models/ProductOption.js';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import { type ProductOptionPersistenceOutputPort } from '../ports/ProductOptionPersistenceOutputPort.js';
import { ProductOptionFindQueryHandler } from './ProductOptionFindQueryHandler.js';

describe(ProductOptionFindQueryHandler, () => {
  let productOptionPersistenceOutputPortMock: Mocked<ProductOptionPersistenceOutputPort>;
  let productOptionFindQueryHandler: ProductOptionFindQueryHandler;

  beforeAll(() => {
    productOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productOptionFindQueryHandler = new ProductOptionFindQueryHandler(
      productOptionPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ProductOptionFindQuery, ProductOptionFindQuery]>([
      [
        'no filters',
        new ProductOptionFindQuery({ filters: {} }),
        new ProductOptionFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ProductOptionFindQuery({
          filters: { ids: [ProductOptionFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ProductOptionFindQuery({
          filters: { ids: [ProductOptionFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ProductOptionFindQuery({
          filters: { ids: ['not-a-uuid', ProductOptionFixtures.any.id] },
        }),
        new ProductOptionFindQuery({
          filters: { ids: [ProductOptionFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ProductOptionFindQuery({
          filters: {
            storeIds: ['not-a-uuid', ProductOptionFixtures.any.storeId],
          },
        }),
        new ProductOptionFindQuery({
          filters: { storeIds: [ProductOptionFixtures.any.storeId] },
        }),
      ],
      [
        'a title surrounded by spaces',
        new ProductOptionFindQuery({ filters: { titleLike: '  Summ  ' } }),
        new ProductOptionFindQuery({ filters: { titleLike: 'Summ' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ProductOptionFindQuery,
        expectedQuery: ProductOptionFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ProductOption[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ProductOptionFixtures.any];

            productOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await productOptionFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productOptionPersistenceOutputPort.findMany()', () => {
            expect(
              productOptionPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ProductOptionFindQuery]>([
      [
        'an empty id list',
        new ProductOptionFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new ProductOptionFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ProductOptionFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductOptionFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productOptionFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productOptionPersistenceOutputPort.findMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ProductOptionFindQuery]>([
      [
        'an invalid pagination',
        new ProductOptionFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a title of fewer than 3 characters',
        new ProductOptionFindQuery({ filters: { titleLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductOptionFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productOptionFindQueryHandler.handle(queryFixture);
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

        it('should not call productOptionPersistenceOutputPort.findMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

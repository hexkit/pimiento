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
import { type ProductType } from '../../domain/models/ProductType.js';
import { ProductTypeFixtures } from '../fixtures/ProductTypeFixtures.js';
import { ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import { type ProductTypePersistenceOutputPort } from '../ports/ProductTypePersistenceOutputPort.js';
import { ProductTypeFindQueryHandler } from './ProductTypeFindQueryHandler.js';

describe(ProductTypeFindQueryHandler, () => {
  let productTypePersistenceOutputPortMock: Mocked<ProductTypePersistenceOutputPort>;
  let productTypeFindQueryHandler: ProductTypeFindQueryHandler;

  beforeAll(() => {
    productTypePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productTypeFindQueryHandler = new ProductTypeFindQueryHandler(
      productTypePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ProductTypeFindQuery, ProductTypeFindQuery]>([
      [
        'no filters',
        new ProductTypeFindQuery({ filters: {} }),
        new ProductTypeFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ProductTypeFindQuery({
          filters: { ids: [ProductTypeFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ProductTypeFindQuery({
          filters: { ids: [ProductTypeFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ProductTypeFindQuery({
          filters: { ids: ['not-a-uuid', ProductTypeFixtures.any.id] },
        }),
        new ProductTypeFindQuery({
          filters: { ids: [ProductTypeFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ProductTypeFindQuery({
          filters: {
            storeIds: ['not-a-uuid', ProductTypeFixtures.any.storeId],
          },
        }),
        new ProductTypeFindQuery({
          filters: { storeIds: [ProductTypeFixtures.any.storeId] },
        }),
      ],
      [
        'a value surrounded by spaces',
        new ProductTypeFindQuery({ filters: { valueLike: '  Shir  ' } }),
        new ProductTypeFindQuery({ filters: { valueLike: 'Shir' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ProductTypeFindQuery,
        expectedQuery: ProductTypeFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ProductType[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ProductTypeFixtures.any];

            productTypePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await productTypeFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productTypePersistenceOutputPort.findMany()', () => {
            expect(
              productTypePersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ProductTypeFindQuery]>([
      ['an empty id list', new ProductTypeFindQuery({ filters: { ids: [] } })],
      [
        'only ids that are not UUIDs',
        new ProductTypeFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ProductTypeFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductTypeFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productTypeFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productTypePersistenceOutputPort.findMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ProductTypeFindQuery]>([
      [
        'an invalid pagination',
        new ProductTypeFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a value of fewer than 3 characters',
        new ProductTypeFindQuery({ filters: { valueLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductTypeFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productTypeFindQueryHandler.handle(queryFixture);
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

        it('should not call productTypePersistenceOutputPort.findMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

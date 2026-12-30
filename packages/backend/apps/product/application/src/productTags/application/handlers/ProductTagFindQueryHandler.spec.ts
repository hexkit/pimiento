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
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { type ProductTag } from '../../domain/models/ProductTag.js';
import { ProductTagFixtures } from '../fixtures/ProductTagFixtures.js';
import { ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import { type ProductTagPersistenceOutputPort } from '../ports/ProductTagPersistenceOutputPort.js';
import { ProductTagFindQueryHandler } from './ProductTagFindQueryHandler.js';

describe(ProductTagFindQueryHandler, () => {
  let productTagPersistenceOutputPortMock: Mocked<ProductTagPersistenceOutputPort>;
  let productTagFindQueryHandler: ProductTagFindQueryHandler;

  beforeAll(() => {
    productTagPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productTagFindQueryHandler = new ProductTagFindQueryHandler(
      productTagPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ProductTagFindQuery, ProductTagFindQuery]>([
      [
        'no filters',
        new ProductTagFindQuery({ filters: {} }),
        new ProductTagFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ProductTagFindQuery({
          filters: { ids: [ProductTagFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ProductTagFindQuery({
          filters: { ids: [ProductTagFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ProductTagFindQuery({
          filters: { ids: ['not-a-uuid', ProductTagFixtures.any.id] },
        }),
        new ProductTagFindQuery({
          filters: { ids: [ProductTagFixtures.any.id] },
        }),
      ],
      [
        'productIds, one of them not a UUID',
        new ProductTagFindQuery({
          filters: { productIds: ['not-a-uuid', ProductFixtures.any.id] },
        }),
        new ProductTagFindQuery({
          filters: { productIds: [ProductFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ProductTagFindQuery({
          filters: {
            storeIds: ['not-a-uuid', ProductTagFixtures.any.storeId],
          },
        }),
        new ProductTagFindQuery({
          filters: { storeIds: [ProductTagFixtures.any.storeId] },
        }),
      ],
      [
        'a short exact value surrounded by spaces',
        new ProductTagFindQuery({ filters: { value: ' TV ' } }),
        new ProductTagFindQuery({ filters: { value: 'TV' } }),
      ],
      [
        'a value surrounded by spaces',
        new ProductTagFindQuery({ filters: { valueLike: '  Summ  ' } }),
        new ProductTagFindQuery({ filters: { valueLike: 'Summ' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ProductTagFindQuery,
        expectedQuery: ProductTagFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ProductTag[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ProductTagFixtures.any];

            productTagPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await productTagFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productTagPersistenceOutputPort.findMany()', () => {
            expect(
              productTagPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ProductTagFindQuery]>([
      ['an empty id list', new ProductTagFindQuery({ filters: { ids: [] } })],
      [
        'only ids that are not UUIDs',
        new ProductTagFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only productIds that are not UUIDs',
        new ProductTagFindQuery({ filters: { productIds: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ProductTagFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductTagFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productTagFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productTagPersistenceOutputPort.findMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ProductTagFindQuery]>([
      [
        'an invalid pagination',
        new ProductTagFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a value of fewer than 3 characters',
        new ProductTagFindQuery({ filters: { valueLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductTagFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productTagFindQueryHandler.handle(queryFixture);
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

        it('should not call productTagPersistenceOutputPort.findMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

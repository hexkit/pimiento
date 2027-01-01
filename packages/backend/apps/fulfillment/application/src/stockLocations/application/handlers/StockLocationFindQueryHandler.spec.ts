import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { type StockLocation } from '../../domain/models/StockLocation.js';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.js';
import { StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import { type StockLocationPersistenceOutputPort } from '../ports/StockLocationPersistenceOutputPort.js';
import { StockLocationFindQueryHandler } from './StockLocationFindQueryHandler.js';

describe(StockLocationFindQueryHandler, () => {
  let stockLocationPersistenceOutputPortMock: Mocked<StockLocationPersistenceOutputPort>;
  let stockLocationFindQueryHandler: StockLocationFindQueryHandler;

  beforeAll(() => {
    stockLocationPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    stockLocationFindQueryHandler = new StockLocationFindQueryHandler(
      stockLocationPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, StockLocationFindQuery, StockLocationFindQuery]>([
      [
        'no filters',
        new StockLocationFindQuery({ filters: {} }),
        new StockLocationFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new StockLocationFindQuery({
          filters: { ids: [StockLocationFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new StockLocationFindQuery({
          filters: { ids: [StockLocationFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new StockLocationFindQuery({
          filters: { ids: ['not-a-uuid', StockLocationFixtures.any.id] },
        }),
        new StockLocationFindQuery({
          filters: { ids: [StockLocationFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new StockLocationFindQuery({
          filters: {
            storeIds: ['not-a-uuid', StockLocationFixtures.any.storeId],
          },
        }),
        new StockLocationFindQuery({
          filters: { storeIds: [StockLocationFixtures.any.storeId] },
        }),
      ],
      [
        'a name surrounded by spaces',
        new StockLocationFindQuery({ filters: { nameLike: '  Frag  ' } }),
        new StockLocationFindQuery({ filters: { nameLike: 'Frag' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: StockLocationFindQuery,
        expectedQuery: StockLocationFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: StockLocation[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [StockLocationFixtures.any];

            stockLocationPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await stockLocationFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call stockLocationPersistenceOutputPort.findMany()', () => {
            expect(
              stockLocationPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, StockLocationFindQuery]>([
      [
        'an empty id list',
        new StockLocationFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new StockLocationFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new StockLocationFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: StockLocationFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await stockLocationFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call stockLocationPersistenceOutputPort.findMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, StockLocationFindQuery]>([
      [
        'an invalid pagination',
        new StockLocationFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a name of fewer than 3 characters',
        new StockLocationFindQuery({ filters: { nameLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: StockLocationFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await stockLocationFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentFindQueryInvalidError', () => {
          expect(FulfillmentFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call stockLocationPersistenceOutputPort.findMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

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
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { FulfillmentSetFindQueryHandler } from './FulfillmentSetFindQueryHandler.js';

describe(FulfillmentSetFindQueryHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let fulfillmentSetFindQueryHandler: FulfillmentSetFindQueryHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    fulfillmentSetFindQueryHandler = new FulfillmentSetFindQueryHandler(
      fulfillmentSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, FulfillmentSetFindQuery, FulfillmentSetFindQuery]>([
      [
        'no filters',
        new FulfillmentSetFindQuery({ filters: {} }),
        new FulfillmentSetFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new FulfillmentSetFindQuery({
          filters: { ids: [FulfillmentSetFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new FulfillmentSetFindQuery({
          filters: { ids: [FulfillmentSetFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new FulfillmentSetFindQuery({
          filters: { ids: ['not-a-uuid', FulfillmentSetFixtures.any.id] },
        }),
        new FulfillmentSetFindQuery({
          filters: { ids: [FulfillmentSetFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new FulfillmentSetFindQuery({
          filters: {
            storeIds: ['not-a-uuid', FulfillmentSetFixtures.any.storeId],
          },
        }),
        new FulfillmentSetFindQuery({
          filters: { storeIds: [FulfillmentSetFixtures.any.storeId] },
        }),
      ],
      [
        'stockLocationIds, one of them not a UUID',
        new FulfillmentSetFindQuery({
          filters: {
            stockLocationIds: [
              'not-a-uuid',
              FulfillmentSetFixtures.any.stockLocationId,
            ],
          },
        }),
        new FulfillmentSetFindQuery({
          filters: {
            stockLocationIds: [FulfillmentSetFixtures.any.stockLocationId],
          },
        }),
      ],
      [
        'a name surrounded by spaces',
        new FulfillmentSetFindQuery({ filters: { nameLike: '  Pick  ' } }),
        new FulfillmentSetFindQuery({ filters: { nameLike: 'Pick' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: FulfillmentSetFindQuery,
        expectedQuery: FulfillmentSetFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: FulfillmentSet[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [FulfillmentSetFixtures.any];

            fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await fulfillmentSetFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call fulfillmentSetPersistenceOutputPort.findMany()', () => {
            expect(
              fulfillmentSetPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, FulfillmentSetFindQuery]>([
      [
        'an empty id list',
        new FulfillmentSetFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new FulfillmentSetFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only stockLocationIds that are not UUIDs',
        new FulfillmentSetFindQuery({
          filters: { stockLocationIds: ['not-a-uuid'] },
        }),
      ],
      [
        'only storeIds that are not UUIDs',
        new FulfillmentSetFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: FulfillmentSetFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await fulfillmentSetFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.findMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, FulfillmentSetFindQuery]>([
      [
        'an invalid pagination',
        new FulfillmentSetFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a name of fewer than 3 characters',
        new FulfillmentSetFindQuery({ filters: { nameLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: FulfillmentSetFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await fulfillmentSetFindQueryHandler.handle(queryFixture);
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

        it('should not call fulfillmentSetPersistenceOutputPort.findMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

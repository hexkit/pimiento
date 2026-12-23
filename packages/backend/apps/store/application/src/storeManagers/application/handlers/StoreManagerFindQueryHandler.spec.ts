import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerFixtures } from '../fixtures/StoreManagerFixtures.js';
import { StoreManagerFindQuery } from '../models/StoreManagerFindQuery.js';
import { type StoreManagerPersistenceOutputPort } from '../ports/StoreManagerPersistenceOutputPort.js';
import { StoreManagerFindQueryHandler } from './StoreManagerFindQueryHandler.js';

describe(StoreManagerFindQueryHandler, () => {
  let storeManagerPersistenceOutputPortMock: Mocked<StoreManagerPersistenceOutputPort>;
  let storeManagerFindQueryHandler: StoreManagerFindQueryHandler;

  beforeAll(() => {
    storeManagerPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    storeManagerFindQueryHandler = new StoreManagerFindQueryHandler(
      storeManagerPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, StoreManagerFindQuery, StoreManagerFindQuery]>([
      [
        'store ids',
        new StoreManagerFindQuery({
          filters: { storeIds: [StoreManagerFixtures.any.storeId] },
        }),
        new StoreManagerFindQuery({
          filters: { storeIds: [StoreManagerFixtures.any.storeId] },
        }),
      ],
      [
        'no filters',
        new StoreManagerFindQuery({ filters: {} }),
        new StoreManagerFindQuery({ filters: {} }),
      ],
      [
        'uppercase and malformed store ids and user ids',
        new StoreManagerFindQuery({
          filters: {
            storeIds: [
              'not-a-uuid',
              StoreManagerFixtures.withIdsUppercase.storeId,
            ],
            userIds: [
              'not-a-uuid',
              StoreManagerFixtures.withIdsUppercase.userId,
            ],
          },
        }),
        new StoreManagerFindQuery({
          filters: {
            storeIds: [StoreManagerFixtures.any.storeId],
            userIds: [StoreManagerFixtures.any.userId],
          },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: StoreManagerFindQuery,
        expectedQuery: StoreManagerFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: StoreManager[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [StoreManagerFixtures.any];

            storeManagerPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await storeManagerFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call storeManagerPersistenceOutputPort.findMany()', () => {
            expect(
              storeManagerPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, StoreManagerFindQuery]>([
      [
        'only store ids that are not UUIDs',
        new StoreManagerFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
      [
        'only user ids that are not UUIDs',
        new StoreManagerFindQuery({ filters: { userIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: StoreManagerFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await storeManagerFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeManagerPersistenceOutputPort.findMany()', () => {
          expect(
            storeManagerPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });
});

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
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StoreNotFoundError } from '../../../stores/application/models/StoreNotFoundError.js';
import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerFixtures } from '../fixtures/StoreManagerFixtures.js';
import { StoreManagerListQuery } from '../models/StoreManagerListQuery.js';
import { type StoreManagerPersistenceOutputPort } from '../ports/StoreManagerPersistenceOutputPort.js';
import { type ExistingStoreIdResolver } from '../services/ExistingStoreIdResolver.js';
import { StoreManagerListQueryHandler } from './StoreManagerListQueryHandler.js';

describe(StoreManagerListQueryHandler, () => {
  let existingStoreIdResolverMock: Mocked<
    Pick<ExistingStoreIdResolver, 'resolve'>
  >;
  let storeManagerListQueryHandler: StoreManagerListQueryHandler;
  let storeManagerPersistenceOutputPortMock: Mocked<StoreManagerPersistenceOutputPort>;

  beforeAll(() => {
    existingStoreIdResolverMock = {
      resolve: vitest.fn(),
    };
    storeManagerPersistenceOutputPortMock = {
      add: vitest.fn(),
      findByStoreId: vitest.fn(),
      remove: vitest.fn(),
    };

    storeManagerListQueryHandler = new StoreManagerListQueryHandler(
      existingStoreIdResolverMock as Partial<
        Mocked<ExistingStoreIdResolver>
      > as Mocked<ExistingStoreIdResolver>,
      storeManagerPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a store id in uppercase', () => {
      describe('when called, and the store exists', () => {
        let managersFixture: StoreManager[];
        let result: unknown;

        beforeAll(async () => {
          managersFixture = [
            StoreManagerFixtures.any,
            StoreManagerFixtures.withUserOther,
          ];

          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          storeManagerPersistenceOutputPortMock.findByStoreId.mockResolvedValueOnce(
            managersFixture,
          );

          result = await storeManagerListQueryHandler.handle(
            new StoreManagerListQuery(
              StoreManagerFixtures.withIdsUppercase.storeId,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeManagerPersistenceOutputPort.findByStoreId() with the lowercase id', () => {
          expect(
            storeManagerPersistenceOutputPortMock.findByStoreId,
          ).toHaveBeenCalledExactlyOnceWith(StoreManagerFixtures.any.storeId);
        });

        it('should return the managers', () => {
          expect(result).toBe(managersFixture);
        });
      });

      describe('when called, and no store has it', () => {
        let errorFixture: StoreNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreNotFoundError();

          existingStoreIdResolverMock.resolve.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await storeManagerListQueryHandler.handle(
              new StoreManagerListQuery(StoreManagerFixtures.any.storeId),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeManagerPersistenceOutputPort.findByStoreId()', () => {
          expect(
            storeManagerPersistenceOutputPortMock.findByStoreId,
          ).not.toHaveBeenCalled();
        });

        it('should throw the StoreNotFoundError', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

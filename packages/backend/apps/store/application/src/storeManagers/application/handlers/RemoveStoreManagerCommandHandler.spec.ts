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
import { StoreManagerFixtures } from '../fixtures/StoreManagerFixtures.js';
import { RemoveStoreManagerCommand } from '../models/RemoveStoreManagerCommand.js';
import { type StoreManagerPersistenceOutputPort } from '../ports/StoreManagerPersistenceOutputPort.js';
import { type ExistingStoreIdResolver } from '../services/ExistingStoreIdResolver.js';
import { RemoveStoreManagerCommandHandler } from './RemoveStoreManagerCommandHandler.js';

describe(RemoveStoreManagerCommandHandler, () => {
  let existingStoreIdResolverMock: Mocked<
    Pick<ExistingStoreIdResolver, 'resolve'>
  >;
  let removeStoreManagerCommandHandler: RemoveStoreManagerCommandHandler;
  let storeManagerPersistenceOutputPortMock: Mocked<StoreManagerPersistenceOutputPort>;

  beforeAll(() => {
    existingStoreIdResolverMock = {
      resolve: vitest.fn(),
    };
    storeManagerPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    removeStoreManagerCommandHandler = new RemoveStoreManagerCommandHandler(
      existingStoreIdResolverMock as Partial<
        Mocked<ExistingStoreIdResolver>
      > as Mocked<ExistingStoreIdResolver>,
      storeManagerPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a store id no store has', () => {
      describe('when called', () => {
        let errorFixture: StoreNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreNotFoundError();

          existingStoreIdResolverMock.resolve.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await removeStoreManagerCommandHandler.handle(
              new RemoveStoreManagerCommand(
                StoreManagerFixtures.any.storeId,
                StoreManagerFixtures.any.userId,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeManagerPersistenceOutputPort.remove()', () => {
          expect(
            storeManagerPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should throw the StoreNotFoundError', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a malformed user id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );

          result = await removeStoreManagerCommandHandler.handle(
            new RemoveStoreManagerCommand(
              StoreManagerFixtures.withUserIdMalformed.storeId,
              StoreManagerFixtures.withUserIdMalformed.userId,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeManagerPersistenceOutputPort.remove()', () => {
          expect(
            storeManagerPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having store and user ids in uppercase', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );

          result = await removeStoreManagerCommandHandler.handle(
            new RemoveStoreManagerCommand(
              StoreManagerFixtures.withIdsUppercase.storeId,
              StoreManagerFixtures.withIdsUppercase.userId,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeManagerPersistenceOutputPort.remove() with lowercase ids', () => {
          expect(
            storeManagerPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith(StoreManagerFixtures.any);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

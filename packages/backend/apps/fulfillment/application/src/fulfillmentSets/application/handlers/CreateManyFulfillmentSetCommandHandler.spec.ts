import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreDirectoryOutputPort } from '../../../storeDirectory/application/ports/StoreDirectoryOutputPort.js';
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type StoreEntityRefPersistenceOutputPort } from '../../../storeEntityRefs/application/ports/StoreEntityRefPersistenceOutputPort.js';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { type CreateFulfillmentSetCommand } from '../models/CreateFulfillmentSetCommand.js';
import { CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { CreateManyFulfillmentSetCommandHandler } from './CreateManyFulfillmentSetCommandHandler.js';

const STORE_ID_FIXTURE: string = FulfillmentSetFixtures.any.storeId;

function buildFulfillmentSetCommandFixture(
  storeId: string,
): CreateFulfillmentSetCommand {
  return {
    id: FulfillmentSetFixtures.any.id,
    name: FulfillmentSetFixtures.any.name,
    storeId,
  };
}

describe(CreateManyFulfillmentSetCommandHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let storeDirectoryOutputPortMock: Mocked<StoreDirectoryOutputPort>;
  let storeEntityRefPersistenceOutputPortMock: Mocked<StoreEntityRefPersistenceOutputPort>;
  let createManyFulfillmentSetCommandHandler: CreateManyFulfillmentSetCommandHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    storeDirectoryOutputPortMock = {
      findExisting: vitest.fn(),
    };
    storeEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    createManyFulfillmentSetCommandHandler =
      new CreateManyFulfillmentSetCommandHandler(
        fulfillmentSetPersistenceOutputPortMock,
        storeDirectoryOutputPortMock,
        storeEntityRefPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having no fulfillment sets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyFulfillmentSetCommandHandler.handle(
            new CreateManyFulfillmentSetCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find store entity refs', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a fulfillment set with a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyFulfillmentSetCommandHandler.handle(
              new CreateManyFulfillmentSetCommand([
                buildFulfillmentSetCommandFixture('not-a-uuid'),
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find store entity refs', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having two fulfillment sets of a referenced store, one with an uppercase store id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [STORE_ID_FIXTURE],
          );

          result = await createManyFulfillmentSetCommandHandler.handle(
            new CreateManyFulfillmentSetCommand([
              buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE.toUpperCase()),
              buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the store entity ref once', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [STORE_ID_FIXTURE] },
          });
        });

        it('should not ask the store directory', () => {
          expect(
            storeDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should call fulfillmentSetPersistenceOutputPort.createMany() with normalized store ids', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyFulfillmentSetCommand([
              buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
              buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
            ]),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a fulfillment set of an unreferenced store', () => {
      describe('when called, and the store directory has the store', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);

          result = await createManyFulfillmentSetCommandHandler.handle(
            new CreateManyFulfillmentSetCommand([
              buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the store directory', () => {
          expect(
            storeDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should add the store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyFulfillmentSetCommand([
              buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
            ]),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store directory does not have the store', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([]);

          try {
            await createManyFulfillmentSetCommandHandler.handle(
              new CreateManyFulfillmentSetCommand([
                buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });

        it('should not add a store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the store gets a tombstone before the ref is added', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([]);

          try {
            await createManyFulfillmentSetCommandHandler.handle(
              new CreateManyFulfillmentSetCommand([
                buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the store directory rejects', () => {
        let directoryErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          directoryErrorFixture = new Error('store directory rejected');

          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockRejectedValueOnce(
            directoryErrorFixture,
          );

          try {
            await createManyFulfillmentSetCommandHandler.handle(
              new CreateManyFulfillmentSetCommand([
                buildFulfillmentSetCommandFixture(STORE_ID_FIXTURE),
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the directory error', () => {
          expect(thrown).toBe(directoryErrorFixture);
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

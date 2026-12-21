import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { DeleteStoreCommand } from '../models/DeleteStoreCommand.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import { type StoreEventOutputPort } from '../ports/StoreEventOutputPort.js';
import { type StorePersistenceOutputPort } from '../ports/StorePersistenceOutputPort.js';
import { DeleteStoreCommandHandler } from './DeleteStoreCommandHandler.js';

describe(DeleteStoreCommandHandler, () => {
  let storeEventOutputPortMock: Mocked<StoreEventOutputPort>;
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;
  let deleteStoreCommandHandler: DeleteStoreCommandHandler;

  beforeAll(() => {
    storeEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
    };
    storePersistenceOutputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findByIds: vitest.fn(),
      search: vitest.fn(),
      update: vitest.fn(),
    };

    deleteStoreCommandHandler = new DeleteStoreCommandHandler(
      storeEventOutputPortMock,
      storePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a command with a malformed id', () => {
      let commandFixture: DeleteStoreCommand;

      beforeAll(() => {
        commandFixture = new DeleteStoreCommand(
          StoreFixtures.withIdMalformed.id,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          try {
            await deleteStoreCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storePersistenceOutputPort.delete()', () => {
          expect(storePersistenceOutputPortMock.delete).not.toHaveBeenCalled();
        });

        it('should not call storeEventOutputPort.publishDeleted()', () => {
          expect(
            storeEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(result).toBeInstanceOf(StoreNotFoundError);
        });
      });
    });

    describe('having a command with an uppercase id', () => {
      let commandFixture: DeleteStoreCommand;

      beforeAll(() => {
        commandFixture = new DeleteStoreCommand(
          StoreFixtures.withIdUppercase.id,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storePersistenceOutputPortMock.delete.mockResolvedValueOnce(
            undefined,
          );
          storeEventOutputPortMock.publishDeleted.mockResolvedValueOnce(
            undefined,
          );

          result = await deleteStoreCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storePersistenceOutputPort.delete() with the lowercased id', () => {
          expect(
            storePersistenceOutputPortMock.delete,
          ).toHaveBeenCalledExactlyOnceWith(StoreFixtures.any.id);
        });

        it('should call storeEventOutputPort.publishDeleted() after storePersistenceOutputPort.delete()', () => {
          expect(
            storeEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledExactlyOnceWith([StoreFixtures.any.id]);
          expect(
            storeEventOutputPortMock.publishDeleted.mock.invocationCallOrder[0],
          ).toBeGreaterThan(
            storePersistenceOutputPortMock.delete.mock.invocationCallOrder[0] ??
              Infinity,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeEventOutputPort.publishDeleted() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('event port rejected');

          storePersistenceOutputPortMock.delete.mockResolvedValueOnce(
            undefined,
          );
          storeEventOutputPortMock.publishDeleted.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteStoreCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(result).toBe(errorFixture);
        });
      });

      describe('when called, and storePersistenceOutputPort.delete() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          storePersistenceOutputPortMock.delete.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteStoreCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeEventOutputPort.publishDeleted()', () => {
          expect(
            storeEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw the rejection', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
});

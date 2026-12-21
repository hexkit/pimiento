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
import { CreateStoreCommand } from '../models/CreateStoreCommand.js';
import { StoreInvalidError } from '../models/StoreInvalidError.js';
import { type StoreEventOutputPort } from '../ports/StoreEventOutputPort.js';
import { type StorePersistenceOutputPort } from '../ports/StorePersistenceOutputPort.js';
import { CreateStoreCommandHandler } from './CreateStoreCommandHandler.js';

describe(CreateStoreCommandHandler, () => {
  let storeEventOutputPortMock: Mocked<StoreEventOutputPort>;
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;
  let createStoreCommandHandler: CreateStoreCommandHandler;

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

    createStoreCommandHandler = new CreateStoreCommandHandler(
      storeEventOutputPortMock,
      storePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a command with an invalid name', () => {
      let commandFixture: CreateStoreCommand;

      beforeAll(() => {
        commandFixture = new CreateStoreCommand(
          StoreFixtures.withNameInvalid.id,
          StoreFixtures.withNameInvalid.name,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          try {
            await createStoreCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storePersistenceOutputPort.create()', () => {
          expect(storePersistenceOutputPortMock.create).not.toHaveBeenCalled();
        });

        it('should not call storeEventOutputPort.publishCreated()', () => {
          expect(
            storeEventOutputPortMock.publishCreated,
          ).not.toHaveBeenCalled();
        });

        it('should throw a StoreInvalidError', () => {
          expect(result).toBeInstanceOf(StoreInvalidError);
        });
      });
    });

    describe('having a command with a valid name', () => {
      let commandFixture: CreateStoreCommand;

      beforeAll(() => {
        commandFixture = new CreateStoreCommand(
          StoreFixtures.any.id,
          StoreFixtures.any.name,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storePersistenceOutputPortMock.create.mockResolvedValueOnce(
            undefined,
          );
          storeEventOutputPortMock.publishCreated.mockResolvedValueOnce(
            undefined,
          );

          result = await createStoreCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storePersistenceOutputPort.create()', () => {
          expect(
            storePersistenceOutputPortMock.create,
          ).toHaveBeenCalledExactlyOnceWith(StoreFixtures.any);
        });

        it('should call storeEventOutputPort.publishCreated() after storePersistenceOutputPort.create()', () => {
          expect(
            storeEventOutputPortMock.publishCreated,
          ).toHaveBeenCalledExactlyOnceWith([StoreFixtures.any.id]);
          expect(
            storeEventOutputPortMock.publishCreated.mock.invocationCallOrder[0],
          ).toBeGreaterThan(
            storePersistenceOutputPortMock.create.mock.invocationCallOrder[0] ??
              Infinity,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeEventOutputPort.publishCreated() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('event port rejected');

          storePersistenceOutputPortMock.create.mockResolvedValueOnce(
            undefined,
          );
          storeEventOutputPortMock.publishCreated.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await createStoreCommandHandler.handle(commandFixture);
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

      describe('when called, and storePersistenceOutputPort.create() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          storePersistenceOutputPortMock.create.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await createStoreCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeEventOutputPort.publishCreated()', () => {
          expect(
            storeEventOutputPortMock.publishCreated,
          ).not.toHaveBeenCalled();
        });

        it('should throw the rejection', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
});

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
import { StoreInvalidError } from '../models/StoreInvalidError.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import { UpdateStoreCommand } from '../models/UpdateStoreCommand.js';
import { type StorePersistenceOutputPort } from '../ports/StorePersistenceOutputPort.js';
import { UpdateStoreCommandHandler } from './UpdateStoreCommandHandler.js';

describe(UpdateStoreCommandHandler, () => {
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;
  let updateStoreCommandHandler: UpdateStoreCommandHandler;

  beforeAll(() => {
    storePersistenceOutputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findByIds: vitest.fn(),
      search: vitest.fn(),
      update: vitest.fn(),
    };

    updateStoreCommandHandler = new UpdateStoreCommandHandler(
      storePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateStoreCommand, new () => Error]>([
      [
        'a malformed id',
        new UpdateStoreCommand(
          StoreFixtures.withIdMalformed.id,
          StoreFixtures.withIdMalformed.name,
        ),
        StoreNotFoundError,
      ],
      [
        'an invalid name',
        new UpdateStoreCommand(
          StoreFixtures.withNameInvalid.id,
          StoreFixtures.withNameInvalid.name,
        ),
        StoreInvalidError,
      ],
    ])(
      'having a command with %s',
      (
        _: string,
        commandFixture: UpdateStoreCommand,
        errorType: new () => Error,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await updateStoreCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call storePersistenceOutputPort.update()', () => {
            expect(
              storePersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });

          it('should throw the error', () => {
            expect(result).toBeInstanceOf(errorType);
          });
        });
      },
    );

    describe('having a command with an uppercase id and a valid name', () => {
      let commandFixture: UpdateStoreCommand;

      beforeAll(() => {
        commandFixture = new UpdateStoreCommand(
          StoreFixtures.withIdUppercase.id,
          StoreFixtures.withNameRenamed.name,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storePersistenceOutputPortMock.update.mockResolvedValueOnce(
            undefined,
          );

          result = await updateStoreCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storePersistenceOutputPort.update() with the lowercased id', () => {
          expect(
            storePersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(StoreFixtures.withNameRenamed);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storePersistenceOutputPort.update() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          storePersistenceOutputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateStoreCommandHandler.handle(commandFixture);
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
    });
  });
});

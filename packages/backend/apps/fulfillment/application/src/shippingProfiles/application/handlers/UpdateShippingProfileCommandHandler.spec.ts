import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.js';
import { ShippingProfileNotFoundError } from '../models/ShippingProfileNotFoundError.js';
import { UpdateShippingProfileCommand } from '../models/UpdateShippingProfileCommand.js';
import { type ShippingProfilePersistenceOutputPort } from '../ports/ShippingProfilePersistenceOutputPort.js';
import { UpdateShippingProfileCommandHandler } from './UpdateShippingProfileCommandHandler.js';

describe(UpdateShippingProfileCommandHandler, () => {
  let shippingProfilePersistenceOutputPortMock: Mocked<ShippingProfilePersistenceOutputPort>;
  let updateShippingProfileCommandHandler: UpdateShippingProfileCommandHandler;

  beforeAll(() => {
    shippingProfilePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateShippingProfileCommandHandler =
      new UpdateShippingProfileCommandHandler(
        shippingProfilePersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateShippingProfileCommand]>([
      [
        'a malformed id',
        new UpdateShippingProfileCommand({
          id: 'not-a-uuid',
          name: 'Fragile',
          storeId: ShippingProfileFixtures.any.storeId,
        }),
      ],
      [
        'a malformed store id',
        new UpdateShippingProfileCommand({
          id: ShippingProfileFixtures.any.id,
          name: 'Fragile',
          storeId: 'not-a-uuid',
        }),
      ],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdateShippingProfileCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateShippingProfileCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a ShippingProfileNotFoundError', () => {
            expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
          });

          it('should not call shippingProfilePersistenceOutputPort.update()', () => {
            expect(
              shippingProfilePersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a command with well-formed ids', () => {
      let commandFixture: UpdateShippingProfileCommand;

      beforeAll(() => {
        commandFixture = new UpdateShippingProfileCommand({
          id: ShippingProfileFixtures.any.id,
          name: 'Fragile',
          storeId: ShippingProfileFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await updateShippingProfileCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfilePersistenceOutputPort.update()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and shippingProfilePersistenceOutputPort.update() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          shippingProfilePersistenceOutputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateShippingProfileCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

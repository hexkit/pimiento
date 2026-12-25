import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.js';
import { CreateManyShippingProfileCommand } from '../models/CreateManyShippingProfileCommand.js';
import { type CreateShippingProfileCommand } from '../models/CreateShippingProfileCommand.js';
import { type ShippingProfileEventOutputPort } from '../ports/ShippingProfileEventOutputPort.js';
import { type ShippingProfilePersistenceOutputPort } from '../ports/ShippingProfilePersistenceOutputPort.js';
import { CreateManyShippingProfileCommandHandler } from './CreateManyShippingProfileCommandHandler.js';

function buildShippingProfileCommandFixture(
  storeId: string,
): CreateShippingProfileCommand {
  return {
    id: ShippingProfileFixtures.any.id,
    name: ShippingProfileFixtures.any.name,
    storeId,
  };
}

describe(CreateManyShippingProfileCommandHandler, () => {
  let shippingProfileEventOutputPortMock: Mocked<ShippingProfileEventOutputPort>;
  let shippingProfilePersistenceOutputPortMock: Mocked<ShippingProfilePersistenceOutputPort>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let createManyShippingProfileCommandHandler: CreateManyShippingProfileCommandHandler;

  beforeAll(() => {
    shippingProfileEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
    };
    shippingProfilePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    resolveMock = vitest.fn();

    createManyShippingProfileCommandHandler =
      new CreateManyShippingProfileCommandHandler(
        shippingProfilePersistenceOutputPortMock,
        shippingProfileEventOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
      );
  });

  describe('.handle', () => {
    describe('having no shipping profiles', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyShippingProfileCommandHandler.handle(
            new CreateManyShippingProfileCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call shippingProfilePersistenceOutputPort.createMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfileEventOutputPort.publishCreated()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishCreated,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a shipping profile', () => {
      let commandFixture: CreateManyShippingProfileCommand;

      beforeAll(() => {
        commandFixture = new CreateManyShippingProfileCommand([
          buildShippingProfileCommandFixture(
            ShippingProfileFixtures.any.storeId.toUpperCase(),
          ),
        ]);
      });

      describe('when called', () => {
        let resolvedFixture: CreateShippingProfileCommand[];
        let result: unknown;

        beforeAll(async () => {
          resolvedFixture = [
            buildShippingProfileCommandFixture(
              ShippingProfileFixtures.any.storeId,
            ),
          ];

          resolveMock.mockResolvedValueOnce(resolvedFixture);

          result =
            await createManyShippingProfileCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith(
            commandFixture.shippingProfiles,
          );
        });

        it('should call shippingProfilePersistenceOutputPort.createMany() with the resolved shipping profiles', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyShippingProfileCommand(resolvedFixture),
          );
        });

        it('should publish the created shipping profiles after they are stored', () => {
          expect(
            shippingProfileEventOutputPortMock.publishCreated,
          ).toHaveBeenCalledExactlyOnceWith([ShippingProfileFixtures.any.id]);
          expect(
            shippingProfileEventOutputPortMock.publishCreated,
          ).toHaveBeenCalledAfter(
            shippingProfilePersistenceOutputPortMock.createMany,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeReferenceResolver.resolve() rejects', () => {
        let errorFixture: StoreNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreNotFoundError();

          resolveMock.mockRejectedValueOnce(errorFixture);

          try {
            await createManyShippingProfileCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the resolver error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call shippingProfileEventOutputPort.publishCreated()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishCreated,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfilePersistenceOutputPort.createMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and shippingProfilePersistenceOutputPort.createMany() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          resolveMock.mockResolvedValueOnce(commandFixture.shippingProfiles);
          shippingProfilePersistenceOutputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await createManyShippingProfileCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfileEventOutputPort.publishCreated()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishCreated,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

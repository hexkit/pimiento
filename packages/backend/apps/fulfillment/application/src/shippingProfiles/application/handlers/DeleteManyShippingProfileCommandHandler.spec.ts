import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.js';
import { DeleteManyShippingProfileCommand } from '../models/DeleteManyShippingProfileCommand.js';
import { ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../models/ShippingProfileNotFoundError.js';
import { type ShippingProfileEventOutputPort } from '../ports/ShippingProfileEventOutputPort.js';
import { type ShippingProfilePersistenceOutputPort } from '../ports/ShippingProfilePersistenceOutputPort.js';
import { DeleteManyShippingProfileCommandHandler } from './DeleteManyShippingProfileCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = ShippingProfileFixtures.any.storeId,
): DeleteManyShippingProfileCommand {
  return new DeleteManyShippingProfileCommand({ ids, storeId });
}

describe(DeleteManyShippingProfileCommandHandler, () => {
  let shippingProfileEventOutputPortMock: Mocked<ShippingProfileEventOutputPort>;
  let shippingProfilePersistenceOutputPortMock: Mocked<ShippingProfilePersistenceOutputPort>;
  let shippingOptionRemovalServiceMock: Mocked<ShippingOptionRemovalService>;
  let deleteManyShippingProfileCommandHandler: DeleteManyShippingProfileCommandHandler;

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

    shippingOptionRemovalServiceMock = {
      removeMany: vitest.fn(),
    } as Partial<
      Mocked<ShippingOptionRemovalService>
    > as Mocked<ShippingOptionRemovalService>;

    deleteManyShippingProfileCommandHandler =
      new DeleteManyShippingProfileCommandHandler(
        shippingProfilePersistenceOutputPortMock,
        shippingProfileEventOutputPortMock,
        shippingOptionRemovalServiceMock,
      );
  });

  describe('.handle', () => {
    describe('having shipping profiles of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyShippingProfileCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            ShippingProfileFixtures.any.id,
            ShippingProfileFixtures.any.id.toUpperCase(),
          ]);

          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );

          result =
            await deleteManyShippingProfileCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfilePersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should remove the shipping options before', () => {
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledExactlyOnceWith({
            shippingProfileIds: commandFixture.ids,
          });
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledBefore(
            shippingProfilePersistenceOutputPortMock.deleteMany,
          );
        });

        it('should call shippingProfilePersistenceOutputPort.deleteMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should publish each deleted shipping profile once after the deletion', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledExactlyOnceWith([ShippingProfileFixtures.any.id]);
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledAfter(
            shippingProfilePersistenceOutputPortMock.deleteMany,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having no identifiers', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await deleteManyShippingProfileCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfilePersistenceOutputPort', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            shippingProfilePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyShippingProfileCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([ShippingProfileFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a shipping profile identifier that is not a UUID',
        buildCommandFixture([ShippingProfileFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyShippingProfileCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyShippingProfileCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call shippingProfilePersistenceOutputPort', () => {
            expect(
              shippingProfilePersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              shippingProfilePersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
            expect(
              shippingProfileEventOutputPortMock.publishDeleted,
            ).not.toHaveBeenCalled();
          });

          it('should throw a ShippingProfileNotFoundError', () => {
            expect(result).toStrictEqual(new ShippingProfileNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no shipping profile of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );

          try {
            await deleteManyShippingProfileCommandHandler.handle(
              buildCommandFixture([
                ShippingProfileFixtures.any.id,
                '50000000-0000-4000-8000-000000000099',
              ]),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfilePersistenceOutputPort.deleteMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ShippingProfileNotFoundError', () => {
          expect(result).toStrictEqual(new ShippingProfileNotFoundError());
        });
      });
    });

    describe('having shipping options that cannot be removed', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );
          shippingOptionRemovalServiceMock.removeMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteManyShippingProfileCommandHandler.handle(
              buildCommandFixture([ShippingProfileFixtures.any.id]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfilePersistenceOutputPort.deleteMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having shipping profiles that cannot be deleted', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );
          shippingProfilePersistenceOutputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteManyShippingProfileCommandHandler.handle(
              buildCommandFixture([ShippingProfileFixtures.any.id]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

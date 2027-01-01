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
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../models/FulfillmentSetNotFoundError.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { DeleteManyFulfillmentSetCommandHandler } from './DeleteManyFulfillmentSetCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = FulfillmentSetFixtures.any.storeId,
): DeleteManyFulfillmentSetCommand {
  return new DeleteManyFulfillmentSetCommand({ ids, storeId });
}

describe(DeleteManyFulfillmentSetCommandHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let shippingOptionRemovalServiceMock: Mocked<ShippingOptionRemovalService>;
  let deleteManyFulfillmentSetCommandHandler: DeleteManyFulfillmentSetCommandHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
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

    deleteManyFulfillmentSetCommandHandler =
      new DeleteManyFulfillmentSetCommandHandler(
        fulfillmentSetPersistenceOutputPortMock,
        shippingOptionRemovalServiceMock,
      );
  });

  describe('.handle', () => {
    describe('having fulfillment sets of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyFulfillmentSetCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            FulfillmentSetFixtures.any.id,
            FulfillmentSetFixtures.any.id.toUpperCase(),
          ]);

          fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [FulfillmentSetFixtures.any],
          );

          result =
            await deleteManyFulfillmentSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fulfillmentSetPersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new FulfillmentSetFindQuery({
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
            fulfillmentSetIds: commandFixture.ids,
          });
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledBefore(
            fulfillmentSetPersistenceOutputPortMock.deleteMany,
          );
        });

        it('should call fulfillmentSetPersistenceOutputPort.deleteMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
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
          result = await deleteManyFulfillmentSetCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call fulfillmentSetPersistenceOutputPort', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            fulfillmentSetPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyFulfillmentSetCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([FulfillmentSetFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a fulfillment set identifier that is not a UUID',
        buildCommandFixture([FulfillmentSetFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyFulfillmentSetCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyFulfillmentSetCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call fulfillmentSetPersistenceOutputPort', () => {
            expect(
              fulfillmentSetPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              fulfillmentSetPersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a FulfillmentSetNotFoundError', () => {
            expect(result).toStrictEqual(new FulfillmentSetNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no fulfillment set of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [FulfillmentSetFixtures.any],
          );

          try {
            await deleteManyFulfillmentSetCommandHandler.handle(
              buildCommandFixture([
                FulfillmentSetFixtures.any.id,
                '30000000-0000-4000-8000-000000000099',
              ]),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.deleteMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a FulfillmentSetNotFoundError', () => {
          expect(result).toStrictEqual(new FulfillmentSetNotFoundError());
        });
      });
    });

    describe('having shipping options that cannot be removed', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [FulfillmentSetFixtures.any],
          );
          shippingOptionRemovalServiceMock.removeMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteManyFulfillmentSetCommandHandler.handle(
              buildCommandFixture([FulfillmentSetFixtures.any.id]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.deleteMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

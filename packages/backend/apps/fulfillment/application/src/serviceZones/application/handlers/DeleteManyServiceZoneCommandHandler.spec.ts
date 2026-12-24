import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { type ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import { ServiceZoneNotFoundError } from '../models/ServiceZoneNotFoundError.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { type ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';
import { DeleteManyServiceZoneCommandHandler } from './DeleteManyServiceZoneCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
): DeleteManyServiceZoneCommand {
  return new DeleteManyServiceZoneCommand({
    fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
    ids,
    storeId: FulfillmentSetFixtures.any.storeId,
  });
}

describe(DeleteManyServiceZoneCommandHandler, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let shippingOptionRemovalServiceMock: Mocked<ShippingOptionRemovalService>;
  let serviceZoneScopeServiceMock: Mocked<ServiceZoneScopeService>;
  let deleteManyServiceZoneCommandHandler: DeleteManyServiceZoneCommandHandler;

  beforeAll(() => {
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    serviceZoneScopeServiceMock = {
      assertFulfillmentSetsOfStore: vitest.fn(),
      assertServiceZonesOfFulfillmentSet: vitest.fn(),
    } as Partial<
      Mocked<ServiceZoneScopeService>
    > as Mocked<ServiceZoneScopeService>;

    shippingOptionRemovalServiceMock = {
      removeMany: vitest.fn(),
    } as Partial<
      Mocked<ShippingOptionRemovalService>
    > as Mocked<ShippingOptionRemovalService>;

    deleteManyServiceZoneCommandHandler =
      new DeleteManyServiceZoneCommandHandler(
        serviceZonePersistenceOutputPortMock,
        serviceZoneScopeServiceMock,
        shippingOptionRemovalServiceMock,
      );
  });

  describe('.handle', () => {
    describe('having service zones of the fulfillment set of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyServiceZoneCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([ServiceZoneFixtures.any.id]);

          result =
            await deleteManyServiceZoneCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should check the fulfillment set belongs to the store', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).toHaveBeenCalledExactlyOnceWith(
            FulfillmentSetFixtures.any.storeId,
            [ServiceZoneFixtures.any.fulfillmentSetId],
          );
        });

        it('should check the service zones belong to the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertServiceZonesOfFulfillmentSet,
          ).toHaveBeenCalledExactlyOnceWith(
            ServiceZoneFixtures.any.fulfillmentSetId,
            [ServiceZoneFixtures.any.id],
          );
        });

        it('should remove the shipping options before', () => {
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledExactlyOnceWith({
            serviceZoneIds: commandFixture.ids,
          });
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledBefore(
            serviceZonePersistenceOutputPortMock.deleteMany,
          );
        });

        it('should call serviceZonePersistenceOutputPort.deleteMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.deleteMany,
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
          result = await deleteManyServiceZoneCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not check the scope', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).not.toHaveBeenCalled();
        });

        it('should not call serviceZonePersistenceOutputPort.deleteMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<
      [
        string,
        'assertFulfillmentSetsOfStore' | 'assertServiceZonesOfFulfillmentSet',
        Error,
      ]
    >([
      [
        'a fulfillment set of another store',
        'assertFulfillmentSetsOfStore',
        new FulfillmentSetNotFoundError(),
      ],
      [
        'a service zone of another fulfillment set',
        'assertServiceZonesOfFulfillmentSet',
        new ServiceZoneNotFoundError(),
      ],
    ])(
      'having %s',
      (
        _: string,
        failingCheck:
          | 'assertFulfillmentSetsOfStore'
          | 'assertServiceZonesOfFulfillmentSet',
        errorFixture: Error,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            serviceZoneScopeServiceMock[failingCheck].mockRejectedValueOnce(
              errorFixture,
            );

            try {
              await deleteManyServiceZoneCommandHandler.handle(
                buildCommandFixture([ServiceZoneFixtures.any.id]),
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call serviceZonePersistenceOutputPort.deleteMany()', () => {
            expect(
              serviceZonePersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should propagate the error', () => {
            expect(result).toBe(errorFixture);
          });
        });
      },
    );

    describe('having shipping options that cannot be removed', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          shippingOptionRemovalServiceMock.removeMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteManyServiceZoneCommandHandler.handle(
              buildCommandFixture([ServiceZoneFixtures.any.id]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call serviceZonePersistenceOutputPort.deleteMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

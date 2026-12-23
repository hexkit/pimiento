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
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { DeleteGeoZoneCommand } from '../models/DeleteGeoZoneCommand.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { GeoZoneNotFoundError } from '../models/GeoZoneNotFoundError.js';
import { type GeoZonePersistenceOutputPort } from '../ports/GeoZonePersistenceOutputPort.js';
import { type ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';
import { DeleteGeoZoneCommandHandler } from './DeleteGeoZoneCommandHandler.js';

function buildCommandFixture(id: string): DeleteGeoZoneCommand {
  return new DeleteGeoZoneCommand({
    fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
    id,
    serviceZoneId: ServiceZoneFixtures.any.id,
    storeId: FulfillmentSetFixtures.any.storeId,
  });
}

describe(DeleteGeoZoneCommandHandler, () => {
  let geoZonePersistenceOutputPortMock: Mocked<GeoZonePersistenceOutputPort>;
  let serviceZoneScopeServiceMock: Mocked<ServiceZoneScopeService>;
  let deleteGeoZoneCommandHandler: DeleteGeoZoneCommandHandler;

  beforeAll(() => {
    geoZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    serviceZoneScopeServiceMock = {
      assertFulfillmentSetsOfStore: vitest.fn(),
      assertServiceZonesOfFulfillmentSet: vitest.fn(),
    } as Partial<
      Mocked<ServiceZoneScopeService>
    > as Mocked<ServiceZoneScopeService>;

    deleteGeoZoneCommandHandler = new DeleteGeoZoneCommandHandler(
      geoZonePersistenceOutputPortMock,
      serviceZoneScopeServiceMock,
    );
  });

  describe('.handle', () => {
    describe('having a geo zone of the service zone', () => {
      describe('when called', () => {
        let commandFixture: DeleteGeoZoneCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture(GeoZoneFixtures.any.id);

          geoZonePersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            GeoZoneFixtures.any,
          );

          result = await deleteGeoZoneCommandHandler.handle(commandFixture);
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

        it('should check the service zone belongs to the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertServiceZonesOfFulfillmentSet,
          ).toHaveBeenCalledExactlyOnceWith(
            ServiceZoneFixtures.any.fulfillmentSetId,
            [ServiceZoneFixtures.any.id],
          );
        });

        it('should find the geo zone within the service zone', () => {
          expect(
            geoZonePersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new GeoZoneFindQuery({
              filters: {
                ids: [GeoZoneFixtures.any.id],
                serviceZoneIds: [ServiceZoneFixtures.any.id],
              },
            }),
          );
        });

        it('should call geoZonePersistenceOutputPort.delete()', () => {
          expect(
            geoZonePersistenceOutputPortMock.delete,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the fulfillment set check rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('fulfillment set check rejected');

          serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteGeoZoneCommandHandler.handle(
              buildCommandFixture(GeoZoneFixtures.any.id),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the check error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call geoZonePersistenceOutputPort.delete()', () => {
          expect(
            geoZonePersistenceOutputPortMock.delete,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the service zone check rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('service zone check rejected');

          serviceZoneScopeServiceMock.assertServiceZonesOfFulfillmentSet.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteGeoZoneCommandHandler.handle(
              buildCommandFixture(GeoZoneFixtures.any.id),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the check error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call geoZonePersistenceOutputPort.delete()', () => {
          expect(
            geoZonePersistenceOutputPortMock.delete,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a geo zone the service zone does not have', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          geoZonePersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await deleteGeoZoneCommandHandler.handle(
              buildCommandFixture(GeoZoneFixtures.any.id),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a GeoZoneNotFoundError', () => {
          expect(GeoZoneNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call geoZonePersistenceOutputPort.delete()', () => {
          expect(
            geoZonePersistenceOutputPortMock.delete,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed geo zone id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteGeoZoneCommandHandler.handle(
              buildCommandFixture('not-a-uuid'),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a GeoZoneNotFoundError', () => {
          expect(GeoZoneNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call geoZonePersistenceOutputPort.findOne()', () => {
          expect(
            geoZonePersistenceOutputPortMock.findOne,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

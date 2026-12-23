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
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { type AddGeoZoneCommand } from '../models/AddGeoZoneCommand.js';
import { AddGeoZonesCommand } from '../models/AddGeoZonesCommand.js';
import { InvalidGeoZoneCodeError } from '../models/InvalidGeoZoneCodeError.js';
import { TooManyGeoZonesError } from '../models/TooManyGeoZonesError.js';
import { type GeoZonePersistenceOutputPort } from '../ports/GeoZonePersistenceOutputPort.js';
import { type ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';
import { AddGeoZonesCommandHandler } from './AddGeoZonesCommandHandler.js';

function buildGeoZones(count: number): AddGeoZoneCommand[] {
  return Array.from(
    { length: count },
    (_: unknown, index: number): AddGeoZoneCommand => ({
      country_code: 'ES',
      id: `20000000-0000-4000-8000-${index.toString().padStart(12, '0')}`,
      type: GeoZoneType.country,
    }),
  );
}

function buildCommandFixture(
  geoZones: readonly AddGeoZoneCommand[],
): AddGeoZonesCommand {
  return new AddGeoZonesCommand({
    fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
    geoZones,
    serviceZoneId: ServiceZoneFixtures.any.id,
    storeId: FulfillmentSetFixtures.any.storeId,
  });
}

describe(AddGeoZonesCommandHandler, () => {
  let geoZonePersistenceOutputPortMock: Mocked<GeoZonePersistenceOutputPort>;
  let serviceZoneScopeServiceMock: Mocked<ServiceZoneScopeService>;
  let addGeoZonesCommandHandler: AddGeoZonesCommandHandler;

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

    addGeoZonesCommandHandler = new AddGeoZonesCommandHandler(
      geoZonePersistenceOutputPortMock,
      serviceZoneScopeServiceMock,
    );
  });

  describe('.handle', () => {
    describe('having 50 geo zones', () => {
      describe('when called', () => {
        let commandFixture: AddGeoZonesCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture(buildGeoZones(50));

          result = await addGeoZonesCommandHandler.handle(commandFixture);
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

        it('should call geoZonePersistenceOutputPort.createMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.createMany,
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
            await addGeoZonesCommandHandler.handle(
              buildCommandFixture(buildGeoZones(1)),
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

        it('should not call geoZonePersistenceOutputPort.createMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.createMany,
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
            await addGeoZonesCommandHandler.handle(
              buildCommandFixture(buildGeoZones(1)),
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

        it('should not call geoZonePersistenceOutputPort.createMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having 51 geo zones', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await addGeoZonesCommandHandler.handle(
              buildCommandFixture(buildGeoZones(51)),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TooManyGeoZonesError', () => {
          expect(TooManyGeoZonesError.is(thrown)).toBe(true);
        });

        it('should not check the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).not.toHaveBeenCalled();
        });

        it('should not call geoZonePersistenceOutputPort.createMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a province geo zone of a subdivision of another country', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await addGeoZonesCommandHandler.handle(
              buildCommandFixture([
                ...buildGeoZones(1),
                {
                  country_code: 'PT',
                  id: '20000000-0000-4000-8000-000000000099',
                  province_code: 'M',
                  type: GeoZoneType.province,
                },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an InvalidGeoZoneCodeError', () => {
          expect(InvalidGeoZoneCodeError.is(thrown)).toBe(true);
        });

        it('should not check the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).not.toHaveBeenCalled();
        });

        it('should not call geoZonePersistenceOutputPort.createMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no geo zones', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await addGeoZonesCommandHandler.handle(buildCommandFixture([]));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should check the service zone belongs to the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertServiceZonesOfFulfillmentSet,
          ).toHaveBeenCalledTimes(1);
        });

        it('should not call geoZonePersistenceOutputPort.createMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

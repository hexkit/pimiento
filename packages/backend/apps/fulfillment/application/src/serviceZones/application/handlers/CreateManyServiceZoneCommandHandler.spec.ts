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
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { InvalidGeoZoneCodeError } from '../models/InvalidGeoZoneCodeError.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { type ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';
import { CreateManyServiceZoneCommandHandler } from './CreateManyServiceZoneCommandHandler.js';

describe(CreateManyServiceZoneCommandHandler, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let serviceZoneScopeServiceMock: Mocked<ServiceZoneScopeService>;
  let createManyServiceZoneCommandHandler: CreateManyServiceZoneCommandHandler;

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

    createManyServiceZoneCommandHandler =
      new CreateManyServiceZoneCommandHandler(
        serviceZonePersistenceOutputPortMock,
        serviceZoneScopeServiceMock,
      );
  });

  describe('.handle', () => {
    describe('having service zones in fulfillment sets of the store', () => {
      describe('when called', () => {
        let commandFixture: CreateManyServiceZoneCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyServiceZoneCommand({
            serviceZones: [
              {
                ...ServiceZoneFixtures.any,
                geoZones: [GeoZoneFixtures.withTypeProvince],
              },
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          });

          result =
            await createManyServiceZoneCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should check the fulfillment sets belong to the store', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).toHaveBeenCalledExactlyOnceWith(
            FulfillmentSetFixtures.any.storeId,
            [ServiceZoneFixtures.any.fulfillmentSetId],
          );
        });

        it('should call serviceZonePersistenceOutputPort.createMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a geo zone of an unassigned country', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyServiceZoneCommandHandler.handle(
              new CreateManyServiceZoneCommand({
                serviceZones: [
                  { ...ServiceZoneFixtures.any, geoZones: [] },
                  {
                    ...ServiceZoneFixtures.any,
                    geoZones: [
                      {
                        ...GeoZoneFixtures.withTypeCountry,
                        country_code: 'ZZ',
                      },
                    ],
                  },
                ],
                storeId: FulfillmentSetFixtures.any.storeId,
              }),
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

        it('should not check the fulfillment sets', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).not.toHaveBeenCalled();
        });

        it('should not call serviceZonePersistenceOutputPort.createMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no service zones', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyServiceZoneCommandHandler.handle(
            new CreateManyServiceZoneCommand({
              serviceZones: [],
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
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

        it('should not call serviceZonePersistenceOutputPort.createMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a fulfillment set of another store', () => {
      describe('when called', () => {
        let errorFixture: FulfillmentSetNotFoundError;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new FulfillmentSetNotFoundError();

          serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await createManyServiceZoneCommandHandler.handle(
              new CreateManyServiceZoneCommand({
                serviceZones: [{ ...ServiceZoneFixtures.any, geoZones: [] }],
                storeId: FulfillmentSetFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call serviceZonePersistenceOutputPort.createMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
});

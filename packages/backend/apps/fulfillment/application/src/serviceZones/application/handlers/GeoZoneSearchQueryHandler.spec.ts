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
import { FulfillmentSearchQueryInvalidError } from '../../../searches/application/models/FulfillmentSearchQueryInvalidError.js';
import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { GeoZoneSearchQuery } from '../models/GeoZoneSearchQuery.js';
import { type GeoZonePersistenceOutputPort } from '../ports/GeoZonePersistenceOutputPort.js';
import { type ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';
import { GeoZoneSearchQueryHandler } from './GeoZoneSearchQueryHandler.js';

function buildQueryFixture(pageSize: number | undefined): GeoZoneSearchQuery {
  return new GeoZoneSearchQuery({
    fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
    page: 3,
    pageSize,
    serviceZoneId: ServiceZoneFixtures.any.id,
    storeId: FulfillmentSetFixtures.any.storeId,
  });
}

describe(GeoZoneSearchQueryHandler, () => {
  let geoZonePersistenceOutputPortMock: Mocked<GeoZonePersistenceOutputPort>;
  let serviceZoneScopeServiceMock: Mocked<ServiceZoneScopeService>;
  let geoZoneSearchQueryHandler: GeoZoneSearchQueryHandler;

  beforeAll(() => {
    geoZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      search: vitest.fn(),
    };
    serviceZoneScopeServiceMock = {
      assertFulfillmentSetsOfStore: vitest.fn(),
      assertServiceZonesOfFulfillmentSet: vitest.fn(),
    } as Partial<
      Mocked<ServiceZoneScopeService>
    > as Mocked<ServiceZoneScopeService>;

    geoZoneSearchQueryHandler = new GeoZoneSearchQueryHandler(
      geoZonePersistenceOutputPortMock,
      serviceZoneScopeServiceMock,
    );
  });

  describe('.handle', () => {
    describe('having a service zone of a fulfillment set of the store', () => {
      describe('when called', () => {
        let geoZonesFixture: GeoZone[];
        let result: unknown;

        beforeAll(async () => {
          geoZonesFixture = [GeoZoneFixtures.withTypeCountry];

          geoZonePersistenceOutputPortMock.search.mockResolvedValueOnce(
            geoZonesFixture,
          );

          result = await geoZoneSearchQueryHandler.handle(
            buildQueryFixture(20),
          );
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

        it('should call geoZonePersistenceOutputPort.search()', () => {
          expect(
            geoZonePersistenceOutputPortMock.search,
          ).toHaveBeenCalledExactlyOnceWith({
            limit: 20,
            offset: 40,
            serviceZoneId: ServiceZoneFixtures.any.id,
          });
        });

        it('should return the geo zones', () => {
          expect(result).toBe(geoZonesFixture);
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
            await geoZoneSearchQueryHandler.handle(buildQueryFixture(20));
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

        it('should not call geoZonePersistenceOutputPort.search()', () => {
          expect(
            geoZonePersistenceOutputPortMock.search,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a page size above 50', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await geoZoneSearchQueryHandler.handle(buildQueryFixture(51));
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentSearchQueryInvalidError', () => {
          expect(FulfillmentSearchQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not check the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type QueryBus } from '@inversifyjs/framework-cqrs';

import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { GeoZoneManagementInputPort } from './GeoZoneManagementInputPort.js';

describe(GeoZoneManagementInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let geoZoneManagementInputPort: GeoZoneManagementInputPort;

  beforeAll(() => {
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };

    geoZoneManagementInputPort = new GeoZoneManagementInputPort(queryBusMock);
  });

  describe('.findMany', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let geoZonesFixture: GeoZone[];
        let propertiesFixture: GeoZoneFindQuery;
        let result: unknown;

        beforeAll(async () => {
          geoZonesFixture = [GeoZoneFixtures.any];
          propertiesFixture = new GeoZoneFindQuery({
            filters: { serviceZoneIds: [GeoZoneFixtures.any.serviceZone.id] },
            pagination: { page: 2, pageSize: 20 },
          });

          queryBusMock.send.mockResolvedValueOnce(geoZonesFixture);

          result = await geoZoneManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the GeoZoneFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the geo zones', () => {
          expect(result).toBe(geoZonesFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: GeoZoneFindQuery;

      beforeAll(() => {
        propertiesFixture = new GeoZoneFindQuery({
          filters: { ids: [GeoZoneFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([GeoZoneFixtures.any]);

          result = await geoZoneManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the GeoZoneFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(GeoZoneFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await geoZoneManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});

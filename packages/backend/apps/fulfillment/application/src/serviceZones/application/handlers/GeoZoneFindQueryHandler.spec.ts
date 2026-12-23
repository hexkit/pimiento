import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { type GeoZonePersistenceOutputPort } from '../ports/GeoZonePersistenceOutputPort.js';
import { GeoZoneFindQueryHandler } from './GeoZoneFindQueryHandler.js';

describe(GeoZoneFindQueryHandler, () => {
  let geoZonePersistenceOutputPortMock: Mocked<GeoZonePersistenceOutputPort>;
  let geoZoneFindQueryHandler: GeoZoneFindQueryHandler;

  beforeAll(() => {
    geoZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      search: vitest.fn(),
    };

    geoZoneFindQueryHandler = new GeoZoneFindQueryHandler(
      geoZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let geoZonesFixture: GeoZone[];
        let queryFixture: GeoZoneFindQuery;
        let result: unknown;

        beforeAll(async () => {
          geoZonesFixture = [GeoZoneFixtures.any];
          queryFixture = new GeoZoneFindQuery({
            ids: [GeoZoneFixtures.any.id],
          });

          geoZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            geoZonesFixture,
          );

          result = await geoZoneFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call geoZonePersistenceOutputPort.findMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should return the geo zones', () => {
          expect(result).toBe(geoZonesFixture);
        });
      });
    });
  });
});

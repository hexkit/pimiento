import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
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
      findOne: vitest.fn(),
    };

    geoZoneFindQueryHandler = new GeoZoneFindQueryHandler(
      geoZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, GeoZoneFindQuery, GeoZoneFindQuery]>([
      [
        'no filters',
        new GeoZoneFindQuery({ filters: {} }),
        new GeoZoneFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new GeoZoneFindQuery({
          filters: { ids: [GeoZoneFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new GeoZoneFindQuery({
          filters: { ids: [GeoZoneFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new GeoZoneFindQuery({
          filters: { ids: ['not-a-uuid', GeoZoneFixtures.any.id] },
        }),
        new GeoZoneFindQuery({ filters: { ids: [GeoZoneFixtures.any.id] } }),
      ],
      [
        'fulfillmentSetIds, one of them not a UUID',
        new GeoZoneFindQuery({
          filters: {
            fulfillmentSetIds: [
              'not-a-uuid',
              GeoZoneFixtures.any.serviceZone.fulfillmentSetId,
            ],
          },
        }),
        new GeoZoneFindQuery({
          filters: {
            fulfillmentSetIds: [
              GeoZoneFixtures.any.serviceZone.fulfillmentSetId,
            ],
          },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new GeoZoneFindQuery({
          filters: {
            storeIds: ['not-a-uuid', FulfillmentSetFixtures.any.storeId],
          },
        }),
        new GeoZoneFindQuery({
          filters: { storeIds: [FulfillmentSetFixtures.any.storeId] },
        }),
      ],
      [
        'serviceZoneIds, one of them not a UUID',
        new GeoZoneFindQuery({
          filters: {
            serviceZoneIds: ['not-a-uuid', GeoZoneFixtures.any.serviceZone.id],
          },
        }),
        new GeoZoneFindQuery({
          filters: { serviceZoneIds: [GeoZoneFixtures.any.serviceZone.id] },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: GeoZoneFindQuery,
        expectedQuery: GeoZoneFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: GeoZone[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [GeoZoneFixtures.any];

            geoZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await geoZoneFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call geoZonePersistenceOutputPort.findMany()', () => {
            expect(
              geoZonePersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, GeoZoneFindQuery]>([
      ['an empty id list', new GeoZoneFindQuery({ filters: { ids: [] } })],
      [
        'only ids that are not UUIDs',
        new GeoZoneFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only fulfillmentSetIds that are not UUIDs',
        new GeoZoneFindQuery({
          filters: { fulfillmentSetIds: ['not-a-uuid'] },
        }),
      ],
      [
        'only storeIds that are not UUIDs',
        new GeoZoneFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
      [
        'only serviceZoneIds that are not UUIDs',
        new GeoZoneFindQuery({ filters: { serviceZoneIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: GeoZoneFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await geoZoneFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call geoZonePersistenceOutputPort.findMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, GeoZoneFindQuery]>([
      [
        'an invalid pagination',
        new GeoZoneFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
    ])('having %s', (_: string, queryFixture: GeoZoneFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await geoZoneFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentFindQueryInvalidError', () => {
          expect(FulfillmentFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call geoZonePersistenceOutputPort.findMany()', () => {
          expect(
            geoZonePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

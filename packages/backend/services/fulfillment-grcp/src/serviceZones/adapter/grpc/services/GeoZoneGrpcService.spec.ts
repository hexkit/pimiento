import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type GeoZone,
  type GeoZoneFindQuery,
  type GeoZoneManagementInputPort,
  GeoZoneType,
} from '@pimiento/backend-fulfillment-application';
import {
  type GeoZone as GeoZoneMessage,
  type GeoZoneFindQuery as GeoZoneFindQueryMessage,
} from '@pimiento/backend-fulfillment-grpc';

import { GeoZoneGrpcService } from './GeoZoneGrpcService.js';

const GEO_ZONE_FIXTURE: GeoZone = {
  country_code: 'ES',
  id: '20000000-0000-4000-8000-000000000002',
  province_code: 'M',
  serviceZone: {
    fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Iberia',
  },
  type: GeoZoneType.province,
};
const GEO_ZONE_MESSAGE_FIXTURE: GeoZoneMessage = {
  id: '20000000-0000-4000-8000-000000000002',
  serviceZoneId: '10000000-0000-4000-8000-000000000001',
  zone: {
    $case: 'province',
    province: { countryCode: 'ES', provinceCode: 'M' },
  },
};

describe(GeoZoneGrpcService, () => {
  let geoZoneManagementInputPortMock: Mocked<
    Pick<GeoZoneManagementInputPort, 'findMany' | 'findOne'>
  >;
  let geoZoneGrpcService: GeoZoneGrpcService;

  beforeAll(() => {
    geoZoneManagementInputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    geoZoneGrpcService = new GeoZoneGrpcService(
      geoZoneManagementInputPortMock as unknown as GeoZoneManagementInputPort,
    );
  });

  describe('.findMany', () => {
    describe.each<[string, GeoZoneFindQueryMessage, GeoZoneFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        {
          filters: {
            fulfillmentSetIds: [],
            ids: [],
            serviceZoneIds: [],
            storeIds: [],
          },
          pagination: {},
        },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            fulfillmentSetIds: ['30000000-0000-4000-8000-000000000001'],
            ids: [GEO_ZONE_FIXTURE.id],
            serviceZoneIds: [GEO_ZONE_FIXTURE.serviceZone.id],
            storeIds: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
          },
          pagination: { page: 2, pageSize: 20 },
        },
        {
          filters: {
            fulfillmentSetIds: ['30000000-0000-4000-8000-000000000001'],
            ids: [GEO_ZONE_FIXTURE.id],
            serviceZoneIds: [GEO_ZONE_FIXTURE.serviceZone.id],
            storeIds: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
          },
          pagination: { page: 2, pageSize: 20 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: GeoZoneFindQueryMessage,
        expectedQuery: GeoZoneFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            geoZoneManagementInputPortMock.findMany.mockResolvedValueOnce([
              GEO_ZONE_FIXTURE,
            ]);

            result = await geoZoneGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call geoZoneManagementInputPort.findMany()', () => {
            expect(
              geoZoneManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the geo zones', () => {
            expect(result).toStrictEqual({
              geoZones: [GEO_ZONE_MESSAGE_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a query, and geoZoneManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          geoZoneManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await geoZoneGrpcService.findMany({ request: {} });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query of a geo zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          geoZoneManagementInputPortMock.findOne.mockResolvedValueOnce(
            GEO_ZONE_FIXTURE,
          );

          result = await geoZoneGrpcService.findOne({
            request: {
              filters: {
                fulfillmentSetIds: ['30000000-0000-4000-8000-000000000001'],
                ids: [GEO_ZONE_FIXTURE.id],
                serviceZoneIds: [GEO_ZONE_FIXTURE.serviceZone.id],
                storeIds: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
              },
              pagination: { page: 2, pageSize: 20 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call geoZoneManagementInputPort.findOne()', () => {
          expect(
            geoZoneManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              fulfillmentSetIds: ['30000000-0000-4000-8000-000000000001'],
              ids: [GEO_ZONE_FIXTURE.id],
              serviceZoneIds: [GEO_ZONE_FIXTURE.serviceZone.id],
              storeIds: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
            },
            pagination: { page: 2, pageSize: 20 },
          });
        });

        it('should return the geo zone', () => {
          expect(result).toStrictEqual({ geoZone: GEO_ZONE_MESSAGE_FIXTURE });
        });
      });
    });

    describe('having a query of no geo zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          geoZoneManagementInputPortMock.findOne.mockResolvedValueOnce(null);

          result = await geoZoneGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no geo zone', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });
});

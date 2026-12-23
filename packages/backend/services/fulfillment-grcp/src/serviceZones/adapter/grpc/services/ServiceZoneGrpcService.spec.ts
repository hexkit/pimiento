import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { InvalidArgumentGrpcError } from '@inversifyjs/grpc-core';
import {
  type GeoZone,
  type ServiceZoneManagementInputPort,
  GeoZoneType,
  type ServiceZone,
  type ServiceZoneToCreate,
  type ServiceZoneFindQuery,
} from '@pimiento/backend-fulfillment-application';
import {
  type AddGeoZonesRequest,
  type CreateManyServiceZoneRequest,
  type DeleteManyServiceZoneRequest,
  type ServiceZoneFindQuery as ServiceZoneFindQueryMessage,
} from '@pimiento/backend-fulfillment-grpc';

const FULFILLMENT_SET_ID_FIXTURE: string =
  '30000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const SERVICE_ZONE_FIXTURE: ServiceZone = {
  fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
  id: '10000000-0000-4000-8000-000000000001',
  name: 'Iberia',
};

import { ServiceZoneGrpcService } from './ServiceZoneGrpcService.js';

describe(ServiceZoneGrpcService, () => {
  let serviceZoneManagementInputPortMock: Mocked<
    Pick<
      ServiceZoneManagementInputPort,
      | 'addGeoZones'
      | 'createMany'
      | 'deleteGeoZone'
      | 'deleteMany'
      | 'findMany'
      | 'findOne'
    >
  >;
  let serviceZoneGrpcService: ServiceZoneGrpcService;

  beforeAll(() => {
    serviceZoneManagementInputPortMock = {
      addGeoZones: vitest.fn(),
      createMany: vitest.fn(async (): Promise<ServiceZone[]> => []),
      deleteGeoZone: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    serviceZoneGrpcService = new ServiceZoneGrpcService(
      serviceZoneManagementInputPortMock as unknown as ServiceZoneManagementInputPort,
    );
  });

  describe('.addGeoZones', () => {
    describe('having a geo zone of each type', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const requestFixture: AddGeoZonesRequest = {
            fulfillmentSetId: SERVICE_ZONE_FIXTURE.fulfillmentSetId,
            geoZones: [
              { zone: { $case: 'country', country: { countryCode: 'ES' } } },
              {
                zone: {
                  $case: 'province',
                  province: { countryCode: 'ES', provinceCode: 'M' },
                },
              },
              {
                zone: {
                  $case: 'city',
                  city: {
                    city: 'Madrid',
                    countryCode: 'ES',
                    provinceCode: 'M',
                  },
                },
              },
              {
                zone: {
                  $case: 'zip',
                  zip: {
                    city: 'Madrid',
                    countryCode: 'ES',
                    provinceCode: 'M',
                    zip: '28013',
                  },
                },
              },
            ],
            serviceZoneId: SERVICE_ZONE_FIXTURE.id,
            storeId: STORE_ID_FIXTURE,
          };
          const geoZonesFixture: GeoZone[] = [
            {
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000001',
              serviceZone: SERVICE_ZONE_FIXTURE,
              type: GeoZoneType.country,
            },
            {
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000002',
              province_code: 'M',
              serviceZone: SERVICE_ZONE_FIXTURE,
              type: GeoZoneType.province,
            },
            {
              city: 'Madrid',
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000003',
              province_code: 'M',
              serviceZone: SERVICE_ZONE_FIXTURE,
              type: GeoZoneType.city,
            },
            {
              city: 'Madrid',
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000004',
              province_code: 'M',
              serviceZone: SERVICE_ZONE_FIXTURE,
              type: GeoZoneType.zip,
              zip: '28013',
            },
          ];

          serviceZoneManagementInputPortMock.addGeoZones.mockResolvedValueOnce(
            geoZonesFixture,
          );

          result = await serviceZoneGrpcService.addGeoZones({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call serviceZoneManagementInputPort.addGeoZones()', () => {
          expect(
            serviceZoneManagementInputPortMock.addGeoZones,
          ).toHaveBeenCalledExactlyOnceWith({
            fulfillmentSetId: SERVICE_ZONE_FIXTURE.fulfillmentSetId,
            geoZones: [
              { country_code: 'ES', type: GeoZoneType.country },
              {
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.province,
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.city,
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.zip,
                zip: '28013',
              },
            ],
            serviceZoneId: SERVICE_ZONE_FIXTURE.id,
            storeId: STORE_ID_FIXTURE,
          });
        });

        it('should return the geo zones', () => {
          expect(result).toStrictEqual({
            geoZones: [
              {
                id: '20000000-0000-4000-8000-000000000001',
                serviceZoneId: SERVICE_ZONE_FIXTURE.id,
                zone: { $case: 'country', country: { countryCode: 'ES' } },
              },
              {
                id: '20000000-0000-4000-8000-000000000002',
                serviceZoneId: SERVICE_ZONE_FIXTURE.id,
                zone: {
                  $case: 'province',
                  province: { countryCode: 'ES', provinceCode: 'M' },
                },
              },
              {
                id: '20000000-0000-4000-8000-000000000003',
                serviceZoneId: SERVICE_ZONE_FIXTURE.id,
                zone: {
                  $case: 'city',
                  city: {
                    city: 'Madrid',
                    countryCode: 'ES',
                    provinceCode: 'M',
                  },
                },
              },
              {
                id: '20000000-0000-4000-8000-000000000004',
                serviceZoneId: SERVICE_ZONE_FIXTURE.id,
                zone: {
                  $case: 'zip',
                  zip: {
                    city: 'Madrid',
                    countryCode: 'ES',
                    provinceCode: 'M',
                    zip: '28013',
                  },
                },
              },
            ],
          });
        });
      });
    });

    describe('having a geo zone without a zone', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await serviceZoneGrpcService.addGeoZones({
              request: {
                fulfillmentSetId: SERVICE_ZONE_FIXTURE.fulfillmentSetId,
                geoZones: [{}],
                serviceZoneId: SERVICE_ZONE_FIXTURE.id,
                storeId: STORE_ID_FIXTURE,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an InvalidArgumentGrpcError', () => {
          expect(thrown).toBeInstanceOf(InvalidArgumentGrpcError);
        });

        it('should not call serviceZoneManagementInputPort.addGeoZones()', () => {
          expect(
            serviceZoneManagementInputPortMock.addGeoZones,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteGeoZone', () => {
    describe('having a geo zone of a service zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await serviceZoneGrpcService.deleteGeoZone({
            request: {
              fulfillmentSetId: SERVICE_ZONE_FIXTURE.fulfillmentSetId,
              id: '20000000-0000-4000-8000-000000000001',
              serviceZoneId: SERVICE_ZONE_FIXTURE.id,
              storeId: STORE_ID_FIXTURE,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call serviceZoneManagementInputPort.deleteGeoZone()', () => {
          expect(
            serviceZoneManagementInputPortMock.deleteGeoZone,
          ).toHaveBeenCalledExactlyOnceWith({
            fulfillmentSetId: SERVICE_ZONE_FIXTURE.fulfillmentSetId,
            id: '20000000-0000-4000-8000-000000000001',
            serviceZoneId: SERVICE_ZONE_FIXTURE.id,
            storeId: STORE_ID_FIXTURE,
          });
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.createMany', () => {
    describe('having service zones with geo zones', () => {
      let requestFixture: CreateManyServiceZoneRequest;
      let serviceZonesFixture: ServiceZone[];
      let serviceZonesToCreateFixture: ServiceZoneToCreate[];
      let result: unknown;

      beforeAll(async () => {
        const iberia: ServiceZone = {
          fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
          id: '10000000-0000-4000-8000-000000000001',
          name: 'Iberia',
        };
        const portugal: ServiceZone = {
          fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
          id: '10000000-0000-4000-8000-000000000002',
          name: 'Portugal',
        };

        serviceZonesToCreateFixture = [
          {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            geoZones: [
              {
                country_code: 'ES',
                type: GeoZoneType.country,
              },
              {
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.province,
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.city,
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.zip,
                zip: '28013',
              },
            ],
            name: 'Iberia',
          },
          {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            geoZones: [
              {
                country_code: 'PT',
                type: GeoZoneType.country,
              },
            ],
            name: 'Portugal',
          },
        ];
        requestFixture = {
          serviceZones: [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              geoZones: [
                {
                  zone: {
                    $case: 'country',
                    country: {
                      countryCode: 'ES',
                    },
                  },
                },
                {
                  zone: {
                    $case: 'province',
                    province: {
                      countryCode: 'ES',
                      provinceCode: 'M',
                    },
                  },
                },
                {
                  zone: {
                    $case: 'city',
                    city: {
                      city: 'Madrid',
                      countryCode: 'ES',
                      provinceCode: 'M',
                    },
                  },
                },
                {
                  zone: {
                    $case: 'zip',
                    zip: {
                      city: 'Madrid',
                      countryCode: 'ES',
                      provinceCode: 'M',
                      zip: '28013',
                    },
                  },
                },
              ],
              name: 'Iberia',
            },
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              geoZones: [
                {
                  zone: {
                    $case: 'country',
                    country: {
                      countryCode: 'PT',
                    },
                  },
                },
              ],
              name: 'Portugal',
            },
          ],
          storeId: STORE_ID_FIXTURE,
        };
        serviceZonesFixture = [iberia, portugal];
        serviceZoneManagementInputPortMock.createMany.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.createMany({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create the service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith({
          serviceZones: serviceZonesToCreateFixture,
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having a service zone with no geo zones', () => {
      let requestFixture: CreateManyServiceZoneRequest;
      let serviceZoneFixture: ServiceZone;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          serviceZones: [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              geoZones: [],
              name: 'Iberia',
            },
          ],
          storeId: STORE_ID_FIXTURE,
        };
        serviceZoneFixture = {
          fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
          id: '10000000-0000-4000-8000-000000000001',
          name: 'Iberia',
        };
        serviceZoneManagementInputPortMock.createMany.mockResolvedValueOnce([
          serviceZoneFixture,
        ]);

        result = await serviceZoneGrpcService.createMany({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create the service zone', () => {
        expect(
          serviceZoneManagementInputPortMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith({
          serviceZones: [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              geoZones: [],
              name: 'Iberia',
            },
          ],
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return the service zone', () => {
        expect(result).toStrictEqual({
          serviceZones: [serviceZoneFixture],
        });
      });
    });

    describe('having no service zones', () => {
      let requestFixture: CreateManyServiceZoneRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          serviceZones: [],
          storeId: STORE_ID_FIXTURE,
        };
        serviceZoneManagementInputPortMock.createMany.mockResolvedValueOnce([]);

        result = await serviceZoneGrpcService.createMany({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create no service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith({
          serviceZones: [],
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return no service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: [],
        });
      });
    });

    describe('having a geo zone without a zone', () => {
      let error: unknown;

      beforeAll(async () => {
        try {
          await serviceZoneGrpcService.createMany({
            request: {
              serviceZones: [
                {
                  fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                  geoZones: [{}],
                  name: 'Iberia',
                },
              ],
              storeId: STORE_ID_FIXTURE,
            },
          });
        } catch (caughtError: unknown) {
          error = caughtError;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an InvalidArgumentGrpcError', () => {
        expect(error).toBeInstanceOf(InvalidArgumentGrpcError);
        expect(error).toHaveProperty('message', 'Geo zone is missing a zone.');
      });

      it('should not create service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.createMany,
        ).not.toHaveBeenCalled();
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      let requestFixture: DeleteManyServiceZoneRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          ids: [
            '10000000-0000-4000-8000-000000000001',
            '10000000-0000-4000-8000-000000000002',
          ],
          storeId: STORE_ID_FIXTURE,
        };

        result = await serviceZoneGrpcService.deleteMany({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete the service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          ids: requestFixture.ids,
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('having no ids', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await serviceZoneGrpcService.deleteMany({
          request: {
            fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
            ids: [],
            storeId: STORE_ID_FIXTURE,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete no service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          ids: [],
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('.findMany', () => {
    describe.each<[string, ServiceZoneFindQueryMessage, ServiceZoneFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        {
          filters: { fulfillmentSetIds: [], ids: [], storeIds: [] },
          pagination: {},
        },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'a country geo zone filter',
        {
          filters: {
            fulfillmentSetIds: [],
            ids: [],
            includeGeoZones: {
              filter: { $case: 'country', country: { countryCode: 'ES' } },
            },
            storeIds: [],
          },
        },
        {
          filters: {
            includeGeoZones: { country_code: 'ES', type: GeoZoneType.country },
          },
          pagination: undefined,
        },
      ],
      [
        'a province geo zone filter',
        {
          filters: {
            fulfillmentSetIds: [],
            ids: [],
            includeGeoZones: {
              filter: {
                $case: 'province',
                province: { countryCode: 'ES', provinceCode: 'M' },
              },
            },
            storeIds: [],
          },
        },
        {
          filters: {
            includeGeoZones: {
              country_code: 'ES',
              province_code: 'M',
              type: GeoZoneType.province,
            },
          },
          pagination: undefined,
        },
      ],
      [
        'a city geo zone filter',
        {
          filters: {
            fulfillmentSetIds: [],
            ids: [],
            includeGeoZones: {
              filter: {
                $case: 'city',
                city: { city: 'Madrid', countryCode: 'ES', provinceCode: 'M' },
              },
            },
            storeIds: [],
          },
        },
        {
          filters: {
            includeGeoZones: {
              city: 'Madrid',
              country_code: 'ES',
              province_code: 'M',
              type: GeoZoneType.city,
            },
          },
          pagination: undefined,
        },
      ],
      [
        'a zip geo zone filter',
        {
          filters: {
            fulfillmentSetIds: [],
            ids: [],
            includeGeoZones: {
              filter: {
                $case: 'zip',
                zip: {
                  city: 'Madrid',
                  countryCode: 'ES',
                  provinceCode: 'M',
                  zip: '28013',
                },
              },
            },
            storeIds: [],
          },
        },
        {
          filters: {
            includeGeoZones: {
              city: 'Madrid',
              country_code: 'ES',
              province_code: 'M',
              type: GeoZoneType.zip,
              zip: '28013',
            },
          },
          pagination: undefined,
        },
      ],
      [
        'ids, a name, scopes and a pagination',
        {
          filters: {
            fulfillmentSetIds: [FULFILLMENT_SET_ID_FIXTURE],
            ids: [SERVICE_ZONE_FIXTURE.id],
            nameLike: 'Iber',
            storeIds: [STORE_ID_FIXTURE],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            fulfillmentSetIds: [FULFILLMENT_SET_ID_FIXTURE],
            ids: [SERVICE_ZONE_FIXTURE.id],
            nameLike: 'Iber',
            storeIds: [STORE_ID_FIXTURE],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ServiceZoneFindQueryMessage,
        expectedQuery: ServiceZoneFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            serviceZoneManagementInputPortMock.findMany.mockResolvedValueOnce([
              SERVICE_ZONE_FIXTURE,
            ]);

            result = await serviceZoneGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call serviceZoneManagementInputPort.findMany()', () => {
            expect(
              serviceZoneManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the service zones', () => {
            expect(result).toStrictEqual({
              serviceZones: [SERVICE_ZONE_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a geo zone filter without a filter', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await serviceZoneGrpcService.findMany({
              request: {
                filters: {
                  fulfillmentSetIds: [],
                  ids: [],
                  includeGeoZones: {},
                  storeIds: [],
                },
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an InvalidArgumentGrpcError', () => {
          expect(thrown).toBeInstanceOf(InvalidArgumentGrpcError);
          expect(thrown).toHaveProperty(
            'message',
            'Geo zone inclusion filter is missing a filter.',
          );
        });

        it('should not call serviceZoneManagementInputPort.findMany()', () => {
          expect(
            serviceZoneManagementInputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a query, and serviceZoneManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          serviceZoneManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await serviceZoneGrpcService.findMany({ request: {} });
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
    describe('having a query of a service zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          serviceZoneManagementInputPortMock.findOne.mockResolvedValueOnce(
            SERVICE_ZONE_FIXTURE,
          );

          result = await serviceZoneGrpcService.findOne({
            request: {
              filters: {
                fulfillmentSetIds: [FULFILLMENT_SET_ID_FIXTURE],
                ids: [SERVICE_ZONE_FIXTURE.id],
                nameLike: 'Iber',
                storeIds: [STORE_ID_FIXTURE],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call serviceZoneManagementInputPort.findOne()', () => {
          expect(
            serviceZoneManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              fulfillmentSetIds: [FULFILLMENT_SET_ID_FIXTURE],
              ids: [SERVICE_ZONE_FIXTURE.id],
              nameLike: 'Iber',
              storeIds: [STORE_ID_FIXTURE],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return the service zone', () => {
          expect(result).toStrictEqual({ serviceZone: SERVICE_ZONE_FIXTURE });
        });
      });
    });

    describe('having a query of no service zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          serviceZoneManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await serviceZoneGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no service zone', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });
});

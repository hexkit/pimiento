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
} from '@pimiento/backend-fulfillment-application';
import {
  type AddGeoZonesRequest,
  type CreateManyServiceZoneRequest,
  type DeleteManyServiceZoneRequest,
  type FindServiceZoneRequest,
  type SearchGeoZonesRequest,
  type SearchServiceZonesRequest,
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
      | 'find'
      | 'findInFulfillmentSet'
      | 'findGeoZones'
    >
  >;
  let serviceZoneGrpcService: ServiceZoneGrpcService;

  beforeAll(() => {
    serviceZoneManagementInputPortMock = {
      addGeoZones: vitest.fn(),
      createMany: vitest.fn(async (): Promise<ServiceZone[]> => []),
      deleteGeoZone: vitest.fn(),
      deleteMany: vitest.fn(),
      find: vitest.fn(async (): Promise<ServiceZone[]> => []),
      findGeoZones: vitest.fn(),
      findInFulfillmentSet: vitest.fn(async (): Promise<ServiceZone[]> => []),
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

  describe('.find', () => {
    let serviceZonesFixture: ServiceZone[];

    beforeAll(() => {
      serviceZonesFixture = [
        {
          fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
          id: '10000000-0000-4000-8000-000000000001',
          name: 'Iberia',
        },
      ];
    });

    describe('having no ids and no geo zone filter', () => {
      let requestFixture: FindServiceZoneRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          ids: [],
        };

        serviceZoneManagementInputPortMock.find.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.find({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find service zones without filters', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {},
          pagination: undefined,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having ids', () => {
      let requestFixture: FindServiceZoneRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          ids: ['10000000-0000-4000-8000-000000000001'],
        };

        serviceZoneManagementInputPortMock.find.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.find({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find service zones with ids', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {
            ids: requestFixture.ids,
          },
          pagination: undefined,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having a country geo zone filter', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneManagementInputPortMock.find.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.find({
          request: {
            ids: [],
            includeGeoZones: {
              filter: {
                $case: 'country',
                country: {
                  countryCode: 'ES',
                },
              },
            },
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find service zones with a country filter', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {
            includeGeoZones: {
              country_code: 'ES',
              type: GeoZoneType.country,
            },
          },
          pagination: undefined,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having a province geo zone filter', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneManagementInputPortMock.find.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.find({
          request: {
            ids: [],
            includeGeoZones: {
              filter: {
                $case: 'province',
                province: {
                  countryCode: 'ES',
                  provinceCode: 'M',
                },
              },
            },
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find service zones with a province filter', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {
            includeGeoZones: {
              country_code: 'ES',
              province_code: 'M',
              type: GeoZoneType.province,
            },
          },
          pagination: undefined,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having a city geo zone filter', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneManagementInputPortMock.find.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.find({
          request: {
            ids: [],
            includeGeoZones: {
              filter: {
                $case: 'city',
                city: {
                  city: 'Madrid',
                  countryCode: 'ES',
                  provinceCode: 'M',
                },
              },
            },
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find service zones with a city filter', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {
            includeGeoZones: {
              city: 'Madrid',
              country_code: 'ES',
              province_code: 'M',
              type: GeoZoneType.city,
            },
          },
          pagination: undefined,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having a zip geo zone filter', () => {
      let result: unknown;

      beforeAll(async () => {
        serviceZoneManagementInputPortMock.find.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneGrpcService.find({
          request: {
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
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find service zones with a zip filter', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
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
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: serviceZonesFixture,
        });
      });
    });

    describe('having a geo zone filter without a filter', () => {
      let error: unknown;

      beforeAll(async () => {
        try {
          await serviceZoneGrpcService.find({
            request: {
              ids: [],
              includeGeoZones: {},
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
        expect(error).toHaveProperty(
          'message',
          'Geo zone inclusion filter is missing a filter.',
        );
      });

      it('should not find service zones', () => {
        expect(serviceZoneManagementInputPortMock.find).not.toHaveBeenCalled();
      });
    });
  });

  describe('.search', () => {
    describe('having a search', () => {
      let requestFixture: SearchServiceZonesRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          ids: [],
          nameLike: 'Iber',
          storeId: STORE_ID_FIXTURE,
        };

        serviceZoneManagementInputPortMock.findInFulfillmentSet.mockResolvedValueOnce(
          [SERVICE_ZONE_FIXTURE],
        );

        result = await serviceZoneGrpcService.search({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.findInFulfillmentSet,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: { ids: undefined, nameLike: 'Iber' },
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          pagination: { page: 1, pageSize: 10 },
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return the service zones', () => {
        expect(result).toStrictEqual({
          serviceZones: [SERVICE_ZONE_FIXTURE],
        });
      });
    });

    describe('having ids', () => {
      beforeAll(async () => {
        serviceZoneManagementInputPortMock.findInFulfillmentSet.mockResolvedValueOnce(
          [],
        );

        await serviceZoneGrpcService.search({
          request: {
            fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
            ids: [SERVICE_ZONE_FIXTURE.id],
            storeId: STORE_ID_FIXTURE,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the service zones with those ids', () => {
        expect(
          serviceZoneManagementInputPortMock.findInFulfillmentSet,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: { ids: [SERVICE_ZONE_FIXTURE.id], nameLike: undefined },
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          pagination: { page: 1, pageSize: 10 },
          storeId: STORE_ID_FIXTURE,
        });
      });
    });
  });

  describe('.searchGeoZones', () => {
    describe('having a page', () => {
      let result: unknown;

      beforeAll(async () => {
        const requestFixture: SearchGeoZonesRequest = {
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          page: 2,
          pageSize: 20,
          serviceZoneId: SERVICE_ZONE_FIXTURE.id,
          storeId: STORE_ID_FIXTURE,
        };
        const geoZonesFixture: GeoZone[] = [
          {
            country_code: 'ES',
            id: '20000000-0000-4000-8000-000000000002',
            province_code: 'M',
            serviceZone: SERVICE_ZONE_FIXTURE,
            type: GeoZoneType.province,
          },
        ];

        serviceZoneManagementInputPortMock.findGeoZones.mockResolvedValueOnce(
          geoZonesFixture,
        );

        result = await serviceZoneGrpcService.searchGeoZones({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZoneManagementInputPort.findGeoZones()', () => {
        expect(
          serviceZoneManagementInputPortMock.findGeoZones,
        ).toHaveBeenCalledExactlyOnceWith({
          fulfillmentSetId: FULFILLMENT_SET_ID_FIXTURE,
          pagination: { page: 2, pageSize: 20 },
          serviceZoneId: SERVICE_ZONE_FIXTURE.id,
          storeId: STORE_ID_FIXTURE,
        });
      });

      it('should return the geo zones', () => {
        expect(result).toStrictEqual({
          geoZones: [
            {
              id: '20000000-0000-4000-8000-000000000002',
              serviceZoneId: SERVICE_ZONE_FIXTURE.id,
              zone: {
                $case: 'province',
                province: { countryCode: 'ES', provinceCode: 'M' },
              },
            },
          ],
        });
      });
    });
  });
});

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
  type ServiceZoneManagementInputPort,
  GeoZoneType,
  type ServiceZone,
  type ServiceZoneToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateManyServiceZoneRequest,
  type DeleteManyServiceZoneRequest,
  type FindServiceZoneRequest,
} from '@pimiento/backend-fulfillment-service-zone-grpc';

import { ServiceZoneGrpcService } from './ServiceZoneGrpcService.js';

describe(ServiceZoneGrpcService, () => {
  let serviceZoneManagementInputPortMock: Mocked<
    Pick<ServiceZoneManagementInputPort, 'createMany' | 'deleteMany' | 'find'>
  >;
  let serviceZoneGrpcService: ServiceZoneGrpcService;

  beforeAll(() => {
    serviceZoneManagementInputPortMock = {
      createMany: vitest.fn(async (): Promise<ServiceZone[]> => []),
      deleteMany: vitest.fn(),
      find: vitest.fn(async (): Promise<ServiceZone[]> => []),
    };

    serviceZoneGrpcService = new ServiceZoneGrpcService(
      serviceZoneManagementInputPortMock as unknown as ServiceZoneManagementInputPort,
    );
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
        ).toHaveBeenCalledExactlyOnceWith(serviceZonesToCreateFixture);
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
        ).toHaveBeenCalledExactlyOnceWith([
          {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            geoZones: [],
            name: 'Iberia',
          },
        ]);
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
        ).toHaveBeenCalledExactlyOnceWith([]);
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
          ids: [
            '10000000-0000-4000-8000-000000000001',
            '10000000-0000-4000-8000-000000000002',
          ],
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
        ).toHaveBeenCalledExactlyOnceWith(requestFixture.ids);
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
            ids: [],
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete no service zones', () => {
        expect(
          serviceZoneManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith([]);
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

      it('should find service zones without criteria', () => {
        expect(
          serviceZoneManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({});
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
          ids: requestFixture.ids,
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
          includeGeoZones: {
            country_code: 'ES',
            type: GeoZoneType.country,
          },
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
          includeGeoZones: {
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.province,
          },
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
          includeGeoZones: {
            city: 'Madrid',
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.city,
          },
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
          includeGeoZones: {
            city: 'Madrid',
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.zip,
            zip: '28013',
          },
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
});

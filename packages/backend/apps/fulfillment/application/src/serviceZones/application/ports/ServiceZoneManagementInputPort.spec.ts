import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetFindQuery } from '../../../fulfillmentSets/application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type CityGeoZone } from '../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../domain/models/CountryGeoZone.js';
import { type CountryGeoZoneInclusionFilter } from '../../domain/models/CountryGeoZoneInclusionFilter.js';
import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../domain/models/ZipGeoZone.js';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { AddGeoZonesCommand } from '../models/AddGeoZonesCommand.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { DeleteGeoZoneCommand } from '../models/DeleteGeoZoneCommand.js';
import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { type GeoZonesToFind } from '../models/GeoZonesToFind.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../models/ServiceZoneNotFoundError.js';
import { type ServiceZonesToFind } from '../models/ServiceZonesToFind.js';
import { type ServiceZoneToCreate } from '../models/ServiceZoneToCreate.js';
import { ServiceZoneManagementInputPort } from './ServiceZoneManagementInputPort.js';

describe(ServiceZoneManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let serviceZoneManagementInputPort: ServiceZoneManagementInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    serviceZoneManagementInputPort = new ServiceZoneManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.addGeoZones', () => {
    describe('having geo zones to add', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(GeoZoneFixtures.withTypeCountry.id)
            .mockReturnValueOnce(GeoZoneFixtures.withTypeZip.id);
          queryBusMock.send.mockResolvedValueOnce([
            GeoZoneFixtures.withTypeZip,
            GeoZoneFixtures.withTypeCountry,
          ]);

          result = await serviceZoneManagementInputPort.addGeoZones({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            geoZones: [
              {
                country_code: 'ES',
                type: GeoZoneType.country,
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.zip,
                zip: '28013',
              },
            ],
            serviceZoneId: ServiceZoneFixtures.any.id,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an AddGeoZonesCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AddGeoZonesCommand({
              fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
              geoZones: [
                {
                  country_code: 'ES',
                  id: GeoZoneFixtures.withTypeCountry.id,
                  type: GeoZoneType.country,
                },
                {
                  city: 'Madrid',
                  country_code: 'ES',
                  id: GeoZoneFixtures.withTypeZip.id,
                  province_code: 'M',
                  type: GeoZoneType.zip,
                  zip: '28013',
                },
              ],
              serviceZoneId: ServiceZoneFixtures.any.id,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        it('should find the geo zones by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new GeoZoneFindQuery({
              filters: {
                ids: [
                  GeoZoneFixtures.withTypeCountry.id,
                  GeoZoneFixtures.withTypeZip.id,
                ],
              },
            }),
          );
        });

        it('should return the geo zones in the order they were sent', () => {
          expect(result).toStrictEqual([
            GeoZoneFixtures.withTypeCountry,
            GeoZoneFixtures.withTypeZip,
          ]);
        });
      });

      describe('when called, and a geo zone is gone before it is read', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(GeoZoneFixtures.withTypeCountry.id)
            .mockReturnValueOnce(GeoZoneFixtures.withTypeZip.id);
          queryBusMock.send.mockResolvedValueOnce([
            GeoZoneFixtures.withTypeZip,
          ]);

          result = await serviceZoneManagementInputPort.addGeoZones({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            geoZones: [
              {
                country_code: 'ES',
                type: GeoZoneType.country,
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                province_code: 'M',
                type: GeoZoneType.zip,
                zip: '28013',
              },
            ],
            serviceZoneId: ServiceZoneFixtures.any.id,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the geo zones that were read', () => {
          expect(result).toStrictEqual([GeoZoneFixtures.withTypeZip]);
        });
      });
    });

    describe('having no geo zones', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await serviceZoneManagementInputPort.addGeoZones({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            geoZones: [],
            serviceZoneId: ServiceZoneFixtures.any.id,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty AddGeoZonesCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AddGeoZonesCommand({
              fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
              geoZones: [],
              serviceZoneId: ServiceZoneFixtures.any.id,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });

  describe('.deleteGeoZone', () => {
    describe('having a geo zone of a service zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await serviceZoneManagementInputPort.deleteGeoZone({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            id: GeoZoneFixtures.any.id,
            serviceZoneId: ServiceZoneFixtures.any.id,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteGeoZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteGeoZoneCommand({
              fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
              id: GeoZoneFixtures.any.id,
              serviceZoneId: ServiceZoneFixtures.any.id,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.createMany', () => {
    describe('having service zones with geo zones', () => {
      describe('when called', () => {
        let commandFixture: CreateManyServiceZoneCommand;
        let result: unknown;
        let serviceZonesFixture: ServiceZone[];
        let serviceZonesToCreateFixture: ServiceZoneToCreate[];

        beforeAll(async () => {
          const iberiaId: string = '10000000-0000-4000-8000-000000000001';
          const portugalId: string = '10000000-0000-4000-8000-000000000002';
          const countryGeoZoneId: string =
            '20000000-0000-4000-8000-000000000001';
          const provinceGeoZoneId: string =
            '20000000-0000-4000-8000-000000000002';
          const cityGeoZoneId: string = '20000000-0000-4000-8000-000000000003';
          const zipGeoZoneId: string = '20000000-0000-4000-8000-000000000004';
          const portugalGeoZoneId: string =
            '20000000-0000-4000-8000-000000000005';
          const iberia: ServiceZone = {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            id: iberiaId,
            name: 'Iberia',
          };
          const portugal: ServiceZone = {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            id: portugalId,
            name: 'Portugal',
          };
          const countryGeoZone: CountryGeoZone = {
            country_code: 'ES',
            id: countryGeoZoneId,
            serviceZone: iberia,
            type: GeoZoneType.country,
          };
          const provinceGeoZone: ProvinceGeoCode = {
            country_code: 'ES',
            id: provinceGeoZoneId,
            province_code: 'M',
            serviceZone: iberia,
            type: GeoZoneType.province,
          };
          const cityGeoZone: CityGeoZone = {
            city: 'Madrid',
            country_code: 'ES',
            id: cityGeoZoneId,
            province_code: 'M',
            serviceZone: iberia,
            type: GeoZoneType.city,
          };
          const zipGeoZone: ZipGeoZone = {
            city: 'Madrid',
            country_code: 'ES',
            id: zipGeoZoneId,
            province_code: 'M',
            serviceZone: iberia,
            type: GeoZoneType.zip,
            zip: '28013',
          };
          const portugalGeoZone: CountryGeoZone = {
            country_code: 'PT',
            id: portugalGeoZoneId,
            serviceZone: portugal,
            type: GeoZoneType.country,
          };

          serviceZonesFixture = [iberia, portugal];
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
          commandFixture = new CreateManyServiceZoneCommand({
            serviceZones: [
              {
                fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                geoZones: [
                  countryGeoZone,
                  provinceGeoZone,
                  cityGeoZone,
                  zipGeoZone,
                ],
                id: iberia.id,
                name: iberia.name,
              },
              {
                fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                geoZones: [portugalGeoZone],
                id: portugal.id,
                name: portugal.name,
              },
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          });

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(iberiaId)
            .mockReturnValueOnce(countryGeoZoneId)
            .mockReturnValueOnce(provinceGeoZoneId)
            .mockReturnValueOnce(cityGeoZoneId)
            .mockReturnValueOnce(zipGeoZoneId)
            .mockReturnValueOnce(portugalId)
            .mockReturnValueOnce(portugalGeoZoneId);

          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          result = await serviceZoneManagementInputPort.createMany({
            serviceZones: serviceZonesToCreateFixture,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should find the service zones by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              filters: {
                ids: [
                  '10000000-0000-4000-8000-000000000001',
                  '10000000-0000-4000-8000-000000000002',
                ],
              },
            }),
          );
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });

    describe('having a service zone with no geo zones', () => {
      describe('when called', () => {
        let commandFixture: CreateManyServiceZoneCommand;
        let serviceZonesFixture: ServiceZone[];

        let result: unknown;

        beforeAll(async () => {
          const serviceZoneId: string = '10000000-0000-4000-8000-000000000001';
          const serviceZone: ServiceZone = {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            id: serviceZoneId,
            name: 'Iberia',
          };

          serviceZonesFixture = [serviceZone];
          commandFixture = new CreateManyServiceZoneCommand({
            serviceZones: [
              {
                fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                geoZones: [],
                id: serviceZoneId,
                name: 'Iberia',
              },
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          });

          uuidV4GeneratorMock.generate.mockReturnValueOnce(serviceZoneId);
          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          result = await serviceZoneManagementInputPort.createMany({
            serviceZones: [
              {
                fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                geoZones: [],
                name: 'Iberia',
              },
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should find the service zone by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              filters: {
                ids: ['10000000-0000-4000-8000-000000000001'],
              },
            }),
          );
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });

    describe('having no service zones', () => {
      describe('when called', () => {
        let result: unknown;
        let serviceZonesFixture: ServiceZone[];

        beforeAll(async () => {
          serviceZonesFixture = [];

          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          result = await serviceZoneManagementInputPort.createMany({
            serviceZones: [],
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyServiceZoneCommand({
              serviceZones: [],
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should find service zones with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              filters: {
                ids: [],
              },
            }),
          );
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });

    describe('having a service zone', () => {
      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            '10000000-0000-4000-8000-000000000001',
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await serviceZoneManagementInputPort.createMany({
              serviceZones: [
                {
                  fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                  geoZones: [],
                  name: 'Iberia',
                },
              ],
              storeId: FulfillmentSetFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the query bus rejects', () => {
        let queryErrorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          queryErrorFixture = new Error('query bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            '10000000-0000-4000-8000-000000000001',
          );
          queryBusMock.send.mockRejectedValueOnce(queryErrorFixture);

          try {
            await serviceZoneManagementInputPort.createMany({
              serviceZones: [
                {
                  fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                  geoZones: [],
                  name: 'Iberia',
                },
              ],
              storeId: FulfillmentSetFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the query error', () => {
          expect(thrown).toBe(queryErrorFixture);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let idsFixture: readonly string[];
        let result: unknown;

        beforeAll(async () => {
          idsFixture = [
            '10000000-0000-4000-8000-000000000001',
            '10000000-0000-4000-8000-000000000002',
          ];

          result = await serviceZoneManagementInputPort.deleteMany({
            fulfillmentSetId: FulfillmentSetFixtures.any.id,
            ids: idsFixture,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyServiceZoneCommand({
              fulfillmentSetId: FulfillmentSetFixtures.any.id,
              ids: idsFixture,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await serviceZoneManagementInputPort.deleteMany({
            fulfillmentSetId: FulfillmentSetFixtures.any.id,
            ids: [],
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty DeleteManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyServiceZoneCommand({
              fulfillmentSetId: FulfillmentSetFixtures.any.id,
              ids: [],
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.find', () => {
    describe('having ids and a geo zone inclusion filter', () => {
      describe('when called', () => {
        let includeGeoZonesFixture: CountryGeoZoneInclusionFilter;
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          includeGeoZonesFixture = {
            country_code: 'ES',
            type: GeoZoneType.country,
          };
          serviceZonesFixture = [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
          ];

          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          result = await serviceZoneManagementInputPort.find({
            filters: {
              ids: ['10000000-0000-4000-8000-000000000001'],
              includeGeoZones: includeGeoZonesFixture,
            },
            pagination: undefined,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a ServiceZoneFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              filters: {
                ids: ['10000000-0000-4000-8000-000000000001'],
                includeGeoZones: includeGeoZonesFixture,
              },
            }),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });

    describe('having no filters', () => {
      describe('when called', () => {
        let queryPropertiesFixture: ServiceZoneFindQuery;
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          queryPropertiesFixture = { filters: {}, pagination: undefined };
          serviceZonesFixture = [];

          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          result = await serviceZoneManagementInputPort.find(
            queryPropertiesFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty ServiceZoneFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery(queryPropertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });
  });

  describe('.findGeoZones', () => {
    describe('having a service zone', () => {
      let propertiesFixture: GeoZonesToFind;

      beforeAll(() => {
        propertiesFixture = {
          fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
          pagination: { page: 2, pageSize: 20 },
          serviceZoneId: ServiceZoneFixtures.any.id,
          storeId: FulfillmentSetFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let geoZonesFixture: GeoZone[];
        let result: unknown;

        beforeAll(async () => {
          geoZonesFixture = [GeoZoneFixtures.withTypeCountry];

          queryBusMock.send
            .mockResolvedValueOnce([FulfillmentSetFixtures.any])
            .mockResolvedValueOnce([ServiceZoneFixtures.any])
            .mockResolvedValueOnce(geoZonesFixture);

          result =
            await serviceZoneManagementInputPort.findGeoZones(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the fulfillment set in the store, then the service zone in the fulfillment set, then the geo zones', () => {
          expect(queryBusMock.send).toHaveBeenCalledTimes(3);
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            1,
            new FulfillmentSetFindQuery({
              filters: {
                ids: [ServiceZoneFixtures.any.fulfillmentSetId],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            2,
            new ServiceZoneFindQuery({
              filters: {
                fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId],
                ids: [ServiceZoneFixtures.any.id],
              },
            }),
          );
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            3,
            new GeoZoneFindQuery({
              filters: { serviceZoneIds: [ServiceZoneFixtures.any.id] },
              pagination: { page: 2, pageSize: 20 },
            }),
          );
        });

        it('should return the geo zones', () => {
          expect(result).toBe(geoZonesFixture);
        });
      });

      describe('when called, and the store has no such fulfillment set', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await serviceZoneManagementInputPort.findGeoZones(
              propertiesFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not send the find query', () => {
          expect(queryBusMock.send).toHaveBeenCalledTimes(1);
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            1,
            new FulfillmentSetFindQuery({
              filters: {
                ids: [ServiceZoneFixtures.any.fulfillmentSetId],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
        });

        it('should throw a FulfillmentSetNotFoundError', () => {
          expect(FulfillmentSetNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the fulfillment set has no such service zone', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([FulfillmentSetFixtures.any]);
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await serviceZoneManagementInputPort.findGeoZones(
              propertiesFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not send the find query', () => {
          expect(queryBusMock.send).toHaveBeenCalledTimes(2);
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            1,
            new FulfillmentSetFindQuery({
              filters: {
                ids: [ServiceZoneFixtures.any.fulfillmentSetId],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            2,
            new ServiceZoneFindQuery({
              filters: {
                fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId],
                ids: [ServiceZoneFixtures.any.id],
              },
            }),
          );
        });

        it('should throw a ServiceZoneNotFoundError', () => {
          expect(ServiceZoneNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findInFulfillmentSet', () => {
    describe('having a fulfillment set', () => {
      let propertiesFixture: ServiceZonesToFind;

      beforeAll(() => {
        propertiesFixture = {
          filters: { nameLike: 'Iber' },
          fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
          pagination: { page: 2, pageSize: 5 },
          storeId: FulfillmentSetFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          serviceZonesFixture = [ServiceZoneFixtures.any];

          queryBusMock.send
            .mockResolvedValueOnce([FulfillmentSetFixtures.any])
            .mockResolvedValueOnce(serviceZonesFixture);

          result =
            await serviceZoneManagementInputPort.findInFulfillmentSet(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the fulfillment set in the store, then its service zones', () => {
          expect(queryBusMock.send).toHaveBeenCalledTimes(2);
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            1,
            new FulfillmentSetFindQuery({
              filters: {
                ids: [ServiceZoneFixtures.any.fulfillmentSetId],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            2,
            new ServiceZoneFindQuery({
              filters: {
                fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId],
                nameLike: 'Iber',
              },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });

      describe('when called, and the store has no such fulfillment set', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await serviceZoneManagementInputPort.findInFulfillmentSet(
              propertiesFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not send the find query', () => {
          expect(queryBusMock.send).toHaveBeenCalledTimes(1);
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            1,
            new FulfillmentSetFindQuery({
              filters: {
                ids: [ServiceZoneFixtures.any.fulfillmentSetId],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
        });

        it('should throw a FulfillmentSetNotFoundError', () => {
          expect(FulfillmentSetNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

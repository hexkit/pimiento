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

import { type CityGeoZone } from '../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../domain/models/CountryGeoZone.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../domain/models/ZipGeoZone.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { type ServiceZoneToCreate } from '../models/ServiceZoneToCreate.js';
import { type UuidV4Generator } from '../services/UuidV4Generator.js';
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

  describe('.createMany', () => {
    describe('having service zones with geo zones', () => {
      describe('when called', () => {
        let callOrder: string[];
        let commandFixture: CreateManyServiceZoneCommand;
        let serviceZonesFixture: ServiceZone[];
        let serviceZonesToCreateFixture: ServiceZoneToCreate[];
        let result: unknown;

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
            id: iberiaId,
            name: 'Iberia',
          };
          const portugal: ServiceZone = {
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

          callOrder = [];
          serviceZonesFixture = [iberia, portugal];
          serviceZonesToCreateFixture = [
            {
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
              geoZones: [
                {
                  country_code: 'PT',
                  type: GeoZoneType.country,
                },
              ],
              name: 'Portugal',
            },
          ];
          commandFixture = new CreateManyServiceZoneCommand([
            {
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
              geoZones: [portugalGeoZone],
              id: portugal.id,
              name: portugal.name,
            },
          ]);

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(iberiaId)
            .mockReturnValueOnce(countryGeoZoneId)
            .mockReturnValueOnce(provinceGeoZoneId)
            .mockReturnValueOnce(cityGeoZoneId)
            .mockReturnValueOnce(zipGeoZoneId)
            .mockReturnValueOnce(portugalId)
            .mockReturnValueOnce(portugalGeoZoneId);
          commandBusMock.send.mockImplementationOnce(async () => {
            callOrder.push('command');
          });
          queryBusMock.send.mockImplementationOnce(async () => {
            callOrder.push('query');

            return serviceZonesFixture;
          });

          result = await serviceZoneManagementInputPort.createMany(
            serviceZonesToCreateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should send the command before the query', () => {
          expect(callOrder).toStrictEqual(['command', 'query']);
        });

        it('should find the service zones by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              ids: [
                '10000000-0000-4000-8000-000000000001',
                '10000000-0000-4000-8000-000000000002',
              ],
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
        let callOrder: string[];
        let commandFixture: CreateManyServiceZoneCommand;
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          const serviceZoneId: string = '10000000-0000-4000-8000-000000000001';
          const serviceZone: ServiceZone = {
            id: serviceZoneId,
            name: 'Iberia',
          };

          callOrder = [];
          serviceZonesFixture = [serviceZone];
          commandFixture = new CreateManyServiceZoneCommand([
            {
              geoZones: [],
              id: serviceZoneId,
              name: 'Iberia',
            },
          ]);

          uuidV4GeneratorMock.generate.mockReturnValueOnce(serviceZoneId);
          commandBusMock.send.mockImplementationOnce(async () => {
            callOrder.push('command');
          });
          queryBusMock.send.mockImplementationOnce(async () => {
            callOrder.push('query');

            return serviceZonesFixture;
          });

          result = await serviceZoneManagementInputPort.createMany([
            {
              geoZones: [],
              name: 'Iberia',
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should send the command before the query', () => {
          expect(callOrder).toStrictEqual(['command', 'query']);
        });

        it('should find the service zone by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              ids: ['10000000-0000-4000-8000-000000000001'],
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
        let callOrder: string[];
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          callOrder = [];
          serviceZonesFixture = [];

          commandBusMock.send.mockImplementationOnce(async () => {
            callOrder.push('command');
          });
          queryBusMock.send.mockImplementationOnce(async () => {
            callOrder.push('query');

            return serviceZonesFixture;
          });

          result = await serviceZoneManagementInputPort.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyServiceZoneCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should send the command before the query', () => {
          expect(callOrder).toStrictEqual(['command', 'query']);
        });

        it('should find service zones with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              ids: [],
            }),
          );
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });
  });
});

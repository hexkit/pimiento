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
import { type CountryGeoZoneInclusionFilter } from '../../domain/models/CountryGeoZoneInclusionFilter.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../domain/models/ZipGeoZone.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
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
        let commandFixture: CreateManyServiceZoneCommand;
        let createManyPromise: Promise<ServiceZone[]> | undefined;
        let resolveCommand: (() => void) | undefined;
        let result: unknown;
        let serviceZonesFixture: ServiceZone[];
        let serviceZonesToCreateFixture: ServiceZoneToCreate[];

        beforeAll(() => {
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

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          createManyPromise = serviceZoneManagementInputPort.createMany(
            serviceZonesToCreateFixture,
          );
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise;
          vitest.clearAllMocks();
        });

        it('should send a CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await createManyPromise;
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
        let commandFixture: CreateManyServiceZoneCommand;
        let createManyPromise: Promise<ServiceZone[]> | undefined;
        let resolveCommand: (() => void) | undefined;
        let result: unknown;
        let serviceZonesFixture: ServiceZone[];

        beforeAll(() => {
          const serviceZoneId: string = '10000000-0000-4000-8000-000000000001';
          const serviceZone: ServiceZone = {
            id: serviceZoneId,
            name: 'Iberia',
          };

          serviceZonesFixture = [serviceZone];
          commandFixture = new CreateManyServiceZoneCommand([
            {
              geoZones: [],
              id: serviceZoneId,
              name: 'Iberia',
            },
          ]);

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          uuidV4GeneratorMock.generate.mockReturnValueOnce(serviceZoneId);
          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          createManyPromise = serviceZoneManagementInputPort.createMany([
            {
              geoZones: [],
              name: 'Iberia',
            },
          ]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise;
          vitest.clearAllMocks();
        });

        it('should send a CreateManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await createManyPromise;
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
        let createManyPromise: Promise<ServiceZone[]> | undefined;
        let resolveCommand: (() => void) | undefined;
        let result: unknown;
        let serviceZonesFixture: ServiceZone[];

        beforeAll(() => {
          serviceZonesFixture = [];

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          createManyPromise = serviceZoneManagementInputPort.createMany([]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise;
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

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await createManyPromise;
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
            await serviceZoneManagementInputPort.createMany([
              {
                geoZones: [],
                name: 'Iberia',
              },
            ]);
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
        let createManyPromise: Promise<ServiceZone[]> | undefined;
        let queryErrorFixture: Error;
        let resolveCommand: (() => void) | undefined;
        let thrown: unknown;

        beforeAll(() => {
          queryErrorFixture = new Error('query bus rejected');

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            '10000000-0000-4000-8000-000000000001',
          );
          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockRejectedValueOnce(queryErrorFixture);

          createManyPromise = serviceZoneManagementInputPort.createMany([
            {
              geoZones: [],
              name: 'Iberia',
            },
          ]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise?.catch((): undefined => undefined);
          vitest.clearAllMocks();
        });

        it('should reject with the query error after the command succeeds', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();

          try {
            await createManyPromise;
          } catch (error: unknown) {
            thrown = error;
          }

          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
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

          result = await serviceZoneManagementInputPort.deleteMany(idsFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyServiceZoneCommand(idsFixture),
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
          result = await serviceZoneManagementInputPort.deleteMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty DeleteManyServiceZoneCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyServiceZoneCommand([]),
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
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
          ];

          queryBusMock.send.mockResolvedValueOnce(serviceZonesFixture);

          result = await serviceZoneManagementInputPort.find({
            ids: ['10000000-0000-4000-8000-000000000001'],
            includeGeoZones: includeGeoZonesFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a ServiceZoneFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              ids: ['10000000-0000-4000-8000-000000000001'],
              includeGeoZones: includeGeoZonesFixture,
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

    describe('having no criteria', () => {
      describe('when called', () => {
        let queryPropertiesFixture: Partial<ServiceZoneFindQuery>;
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          queryPropertiesFixture = {};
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
});

import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { type CityGeoZone } from '../../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../../domain/models/CountryGeoZone.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../../domain/models/ZipGeoZone.js';
import { ServiceZoneDbService } from './ServiceZoneDbService.js';

interface TransactionClient {
  geoZone: {
    createMany: (
      args: Prisma.GeoZoneCreateManyArgs,
    ) => Promise<Prisma.BatchPayload>;
  };
  serviceZone: {
    createMany: (
      args: Prisma.ServiceZoneCreateManyArgs,
    ) => Promise<Prisma.BatchPayload>;
  };
}

type TransactionCallback = (
  transactionClient: TransactionClient,
) => Promise<void>;

function isTransactionCallback(value: unknown): value is TransactionCallback {
  return typeof value === 'function';
}

describe(ServiceZoneDbService, () => {
  let geoZoneCreateManyMock: ReturnType<
    typeof vitest.fn<TransactionClient['geoZone']['createMany']>
  >;
  let serviceZoneCreateManyMock: ReturnType<
    typeof vitest.fn<TransactionClient['serviceZone']['createMany']>
  >;
  let transactionMock: ReturnType<typeof vitest.fn>;
  let serviceZoneDbService: ServiceZoneDbService;

  beforeAll(() => {
    geoZoneCreateManyMock = vitest.fn<
      TransactionClient['geoZone']['createMany']
    >(async () => ({ count: 0 }));
    serviceZoneCreateManyMock = vitest.fn<
      TransactionClient['serviceZone']['createMany']
    >(async () => ({ count: 0 }));

    const transactionClient: TransactionClient = {
      geoZone: {
        createMany: geoZoneCreateManyMock,
      },
      serviceZone: {
        createMany: serviceZoneCreateManyMock,
      },
    };

    transactionMock = vitest.fn(async (callback: unknown): Promise<void> => {
      if (!isTransactionCallback(callback)) {
        throw new Error('Expected a transaction callback');
      }

      await callback(transactionClient);
    });

    serviceZoneDbService = new ServiceZoneDbService({
      $transaction: transactionMock,
    } as unknown as PrismaClient);
  });

  describe('.handle', () => {
    describe('having service zones with geo zones', () => {
      let commandFixture: CreateManyServiceZoneCommand;
      let result: unknown;
      let serviceZonesCreatedBeforeGeoZones: boolean;

      beforeAll(async () => {
        const iberiaId: string = '10000000-0000-4000-8000-000000000001';
        const portugalId: string = '10000000-0000-4000-8000-000000000002';
        const countryGeoZoneId: string = '20000000-0000-4000-8000-000000000001';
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

        result = await serviceZoneDbService.handle(commandFixture);

        const serviceZoneCallOrder: number | undefined =
          serviceZoneCreateManyMock.mock.invocationCallOrder[0];
        const geoZoneCallOrder: number | undefined =
          geoZoneCreateManyMock.mock.invocationCallOrder[0];

        serviceZonesCreatedBeforeGeoZones =
          serviceZoneCallOrder !== undefined &&
          geoZoneCallOrder !== undefined &&
          serviceZoneCallOrder < geoZoneCallOrder;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });

      it('should create the service zones and geo zones in one transaction', () => {
        expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
        );

        const expectedServiceZones: Prisma.ServiceZoneCreateManyArgs = {
          data: [
            {
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
            {
              id: '10000000-0000-4000-8000-000000000002',
              name: 'Portugal',
            },
          ],
        };
        const expectedGeoZones: Prisma.GeoZoneCreateManyArgs = {
          data: [
            {
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000001',
              service_zone_id: '10000000-0000-4000-8000-000000000001',
              type: 'country',
            },
            {
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000002',
              province_code: 'M',
              service_zone_id: '10000000-0000-4000-8000-000000000001',
              type: 'province',
            },
            {
              city: 'Madrid',
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000003',
              province_code: 'M',
              service_zone_id: '10000000-0000-4000-8000-000000000001',
              type: 'city',
            },
            {
              city: 'Madrid',
              country_code: 'ES',
              id: '20000000-0000-4000-8000-000000000004',
              province_code: 'M',
              service_zone_id: '10000000-0000-4000-8000-000000000001',
              type: 'zip',
              zip: '28013',
            },
            {
              country_code: 'PT',
              id: '20000000-0000-4000-8000-000000000005',
              service_zone_id: '10000000-0000-4000-8000-000000000002',
              type: 'country',
            },
          ],
        };

        expect(serviceZoneCreateManyMock).toHaveBeenCalledExactlyOnceWith(
          expectedServiceZones,
        );
        expect(geoZoneCreateManyMock).toHaveBeenCalledExactlyOnceWith(
          expectedGeoZones,
        );
        expect(serviceZonesCreatedBeforeGeoZones).toBe(true);
      });
    });

    describe('having service zones without geo zones', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await serviceZoneDbService.handle(
          new CreateManyServiceZoneCommand([
            {
              geoZones: [],
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
          ]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create the service zones in one transaction', () => {
        const expectedServiceZones: Prisma.ServiceZoneCreateManyArgs = {
          data: [
            {
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
          ],
        };

        expect(result).toBeUndefined();
        expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
        );
        expect(serviceZoneCreateManyMock).toHaveBeenCalledExactlyOnceWith(
          expectedServiceZones,
        );
        expect(geoZoneCreateManyMock).not.toHaveBeenCalled();
      });
    });

    describe('having no service zones', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await serviceZoneDbService.handle(
          new CreateManyServiceZoneCommand([]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should open one transaction and create nothing', () => {
        expect(result).toBeUndefined();
        expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
        );
        expect(serviceZoneCreateManyMock).not.toHaveBeenCalled();
        expect(geoZoneCreateManyMock).not.toHaveBeenCalled();
      });
    });
  });
});

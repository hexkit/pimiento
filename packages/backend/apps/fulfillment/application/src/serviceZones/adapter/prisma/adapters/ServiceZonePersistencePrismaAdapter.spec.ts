import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { FulfillmentSetFixtures } from '../../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetNotFoundError } from '../../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { ServiceZoneFixtures } from '../../../application/fixtures/ServiceZoneFixtures.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { DeleteManyServiceZoneCommand } from '../../../application/models/DeleteManyServiceZoneCommand.js';
import { ServiceZoneFindQuery } from '../../../application/models/ServiceZoneFindQuery.js';
import { ServiceZonePersistenceUnavailableError } from '../../../application/models/ServiceZonePersistenceUnavailableError.js';
import { type ServiceZoneSearchCriteria } from '../../../application/models/ServiceZoneSearchCriteria.js';
import { type CityGeoZone } from '../../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../../domain/models/CountryGeoZone.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../../domain/models/ZipGeoZone.js';
import { ServiceZonePersistencePrismaAdapter } from './ServiceZonePersistencePrismaAdapter.js';

interface TransactionClient {
  geoZone: {
    createMany: (
      args: Prisma.GeoZoneCreateManyArgs,
    ) => Promise<Prisma.BatchPayload>;
    deleteMany: (
      args: Prisma.GeoZoneDeleteManyArgs,
    ) => Promise<Prisma.BatchPayload>;
  };
  serviceZone: {
    createMany: (
      args: Prisma.ServiceZoneCreateManyArgs,
    ) => Promise<Prisma.BatchPayload>;
    deleteMany: (
      args: Prisma.ServiceZoneDeleteManyArgs,
    ) => Promise<Prisma.BatchPayload>;
  };
}

type TransactionCallback = (
  transactionClient: TransactionClient,
) => Promise<void>;

function isTransactionCallback(value: unknown): value is TransactionCallback {
  return typeof value === 'function';
}

const errorFixture: Error = new Error('transaction rejected');

function buildUnreachableDatabaseError(): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code: 'P1001',
  });
}

describe(ServiceZonePersistencePrismaAdapter, () => {
  let geoZoneCreateManyMock: ReturnType<
    typeof vitest.fn<TransactionClient['geoZone']['createMany']>
  >;
  let geoZoneDeleteManyMock: ReturnType<
    typeof vitest.fn<TransactionClient['geoZone']['deleteMany']>
  >;
  let serviceZoneCreateManyMock: ReturnType<
    typeof vitest.fn<TransactionClient['serviceZone']['createMany']>
  >;
  let serviceZoneDeleteManyMock: ReturnType<
    typeof vitest.fn<TransactionClient['serviceZone']['deleteMany']>
  >;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let transactionMock: ReturnType<typeof vitest.fn>;
  let serviceZonePersistencePrismaAdapter: ServiceZonePersistencePrismaAdapter;

  beforeAll(() => {
    geoZoneCreateManyMock = vitest.fn<
      TransactionClient['geoZone']['createMany']
    >(async () => ({ count: 0 }));
    geoZoneDeleteManyMock = vitest.fn<
      TransactionClient['geoZone']['deleteMany']
    >(async () => ({ count: 0 }));
    serviceZoneCreateManyMock = vitest.fn<
      TransactionClient['serviceZone']['createMany']
    >(async () => ({ count: 0 }));
    serviceZoneDeleteManyMock = vitest.fn<
      TransactionClient['serviceZone']['deleteMany']
    >(async () => ({ count: 0 }));

    const transactionClient: TransactionClient = {
      geoZone: {
        createMany: geoZoneCreateManyMock,
        deleteMany: geoZoneDeleteManyMock,
      },
      serviceZone: {
        createMany: serviceZoneCreateManyMock,
        deleteMany: serviceZoneDeleteManyMock,
      },
    };

    transactionMock = vitest.fn(async (callback: unknown): Promise<void> => {
      if (!isTransactionCallback(callback)) {
        throw new Error('Expected a transaction callback');
      }

      await callback(transactionClient);
    });
    findManyMock = vitest.fn(async () => []);

    serviceZonePersistencePrismaAdapter =
      new ServiceZonePersistencePrismaAdapter({
        $transaction: transactionMock,
        serviceZone: {
          findMany: findManyMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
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

        result =
          await serviceZonePersistencePrismaAdapter.createMany(commandFixture);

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
              fulfillment_set_id: '30000000-0000-4000-8000-000000000001',
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
            {
              fulfillment_set_id: '30000000-0000-4000-8000-000000000001',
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
        result = await serviceZonePersistencePrismaAdapter.createMany(
          new CreateManyServiceZoneCommand({
            serviceZones: [
              {
                fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                geoZones: [],
                id: '10000000-0000-4000-8000-000000000001',
                name: 'Iberia',
              },
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create the service zones in one transaction', () => {
        const expectedServiceZones: Prisma.ServiceZoneCreateManyArgs = {
          data: [
            {
              fulfillment_set_id: '30000000-0000-4000-8000-000000000001',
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

    describe.each<[string, () => unknown, (thrown: unknown) => boolean]>([
      [
        'a foreign key violation',
        () =>
          new Prisma.PrismaClientKnownRequestError('foreign key violation', {
            clientVersion: '7.10.1',
            code: 'P2003',
          }),
        (thrown: unknown): boolean => FulfillmentSetNotFoundError.is(thrown),
      ],
      [
        'another error',
        () => errorFixture,
        (thrown: unknown): boolean => thrown === errorFixture,
      ],
    ])(
      'having a service zone, and the transaction rejects with %s',
      (
        _: string,
        buildErrorFixture: () => unknown,
        isExpectedError: (thrown: unknown) => boolean,
      ) => {
        let thrown: unknown;

        beforeAll(async () => {
          transactionMock.mockRejectedValueOnce(buildErrorFixture());

          try {
            await serviceZonePersistencePrismaAdapter.createMany(
              new CreateManyServiceZoneCommand({
                serviceZones: [
                  {
                    fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                    geoZones: [],
                    id: '10000000-0000-4000-8000-000000000001',
                    name: 'Iberia',
                  },
                ],
                storeId: FulfillmentSetFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the mapped error', () => {
          expect(isExpectedError(thrown)).toBe(true);
        });
      },
    );

    describe('having no service zones', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await serviceZonePersistencePrismaAdapter.createMany(
          new CreateManyServiceZoneCommand({
            serviceZones: [],
            storeId: FulfillmentSetFixtures.any.storeId,
          }),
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

    describe('having one service zone with a geo zone', () => {
      let commandFixture: CreateManyServiceZoneCommand;

      beforeAll(() => {
        const serviceZone: ServiceZone = {
          fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
          id: '10000000-0000-4000-8000-000000000001',
          name: 'Iberia',
        };
        const countryGeoZone: CountryGeoZone = {
          country_code: 'ES',
          id: '20000000-0000-4000-8000-000000000001',
          serviceZone,
          type: GeoZoneType.country,
        };

        commandFixture = new CreateManyServiceZoneCommand({
          serviceZones: [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              geoZones: [countryGeoZone],
              id: serviceZone.id,
              name: serviceZone.name,
            },
          ],
          storeId: FulfillmentSetFixtures.any.storeId,
        });
      });

      describe('when called, and the service zone write is rejected', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('service zone write rejected');
          serviceZoneCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await serviceZonePersistencePrismaAdapter.createMany(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the write error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should leave the geo zones unwritten', () => {
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
          );
          expect(serviceZoneCreateManyMock).toHaveBeenCalledTimes(1);
          expect(geoZoneCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having service zone ids', () => {
      let commandFixture: DeleteManyServiceZoneCommand;

      beforeAll(() => {
        commandFixture = new DeleteManyServiceZoneCommand({
          fulfillmentSetId: FulfillmentSetFixtures.any.id,
          ids: [
            '10000000-0000-4000-8000-000000000001',
            '10000000-0000-4000-8000-000000000002',
          ],
          storeId: FulfillmentSetFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let geoZonesDeletedBeforeServiceZones: boolean;
        let result: unknown;

        beforeAll(async () => {
          result =
            await serviceZonePersistencePrismaAdapter.deleteMany(
              commandFixture,
            );

          const geoZoneCallOrder: number | undefined =
            geoZoneDeleteManyMock.mock.invocationCallOrder[0];
          const serviceZoneCallOrder: number | undefined =
            serviceZoneDeleteManyMock.mock.invocationCallOrder[0];

          geoZonesDeletedBeforeServiceZones =
            geoZoneCallOrder !== undefined &&
            serviceZoneCallOrder !== undefined &&
            geoZoneCallOrder < serviceZoneCallOrder;
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });

        it('should delete the geo zones and service zones in one transaction', () => {
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
          );

          const expectedGeoZones: Prisma.GeoZoneDeleteManyArgs = {
            where: {
              service_zone_id: {
                in: [
                  '10000000-0000-4000-8000-000000000001',
                  '10000000-0000-4000-8000-000000000002',
                ],
              },
            },
          };
          const expectedServiceZones: Prisma.ServiceZoneDeleteManyArgs = {
            where: {
              id: {
                in: [
                  '10000000-0000-4000-8000-000000000001',
                  '10000000-0000-4000-8000-000000000002',
                ],
              },
            },
          };

          expect(geoZoneDeleteManyMock).toHaveBeenCalledExactlyOnceWith(
            expectedGeoZones,
          );
          expect(serviceZoneDeleteManyMock).toHaveBeenCalledExactlyOnceWith(
            expectedServiceZones,
          );
          expect(geoZonesDeletedBeforeServiceZones).toBe(true);
        });
      });

      describe('when called, and the geo zone delete is rejected', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('geo zone delete rejected');
          geoZoneDeleteManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await serviceZonePersistencePrismaAdapter.deleteMany(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the delete error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should leave the service zones in place', () => {
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
          );
          expect(geoZoneDeleteManyMock).toHaveBeenCalledTimes(1);
          expect(serviceZoneDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no service zone ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await serviceZonePersistencePrismaAdapter.deleteMany(
            new DeleteManyServiceZoneCommand({
              fulfillmentSetId: FulfillmentSetFixtures.any.id,
              ids: [],
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should open one transaction and delete nothing', () => {
          expect(result).toBeUndefined();
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
          );
          expect(geoZoneDeleteManyMock).not.toHaveBeenCalled();
          expect(serviceZoneDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids and a Madrid city inclusion filter', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          ids: ['10000000-0000-4000-8000-000000000001'],
          includeGeoZones: {
            city: 'Madrid',
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.city,
          },
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              created_at: new Date('2026-01-01T00:00:00.000Z'),
              fulfillment_set_id: '30000000-0000-4000-8000-000000000001',
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
              updated_at: new Date('2026-01-02T00:00:00.000Z'),
            },
          ]);

          result =
            await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query service zones whose geo zones include Madrid', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              geoZones: {
                some: {
                  OR: [
                    {
                      country_code: 'ES',
                      type: 'country',
                    },
                    {
                      country_code: 'ES',
                      province_code: 'M',
                      type: 'province',
                    },
                    {
                      city: 'Madrid',
                      country_code: 'ES',
                      province_code: 'M',
                      type: 'city',
                    },
                  ],
                },
              },
              id: {
                in: ['10000000-0000-4000-8000-000000000001'],
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });

        it('should return service zones', () => {
          const expected: ServiceZone[] = [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
          ];

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a Spain country inclusion filter', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          includeGeoZones: {
            country_code: 'ES',
            type: GeoZoneType.country,
          },
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query country geo zones for Spain', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              geoZones: {
                some: {
                  OR: [
                    {
                      country_code: 'ES',
                      type: 'country',
                    },
                  ],
                },
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });
    });

    describe('having a Madrid province inclusion filter', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          includeGeoZones: {
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.province,
          },
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query country and province geo zones for Madrid', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              geoZones: {
                some: {
                  OR: [
                    {
                      country_code: 'ES',
                      type: 'country',
                    },
                    {
                      country_code: 'ES',
                      province_code: 'M',
                      type: 'province',
                    },
                  ],
                },
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });
    });

    describe('having a Sol zip inclusion filter', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          includeGeoZones: {
            city: 'Madrid',
            country_code: 'ES',
            province_code: 'M',
            type: GeoZoneType.zip,
            zip: '28013',
          },
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query geo zones that include Sol, including zip equality', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              geoZones: {
                some: {
                  OR: [
                    {
                      country_code: 'ES',
                      type: 'country',
                    },
                    {
                      country_code: 'ES',
                      province_code: 'M',
                      type: 'province',
                    },
                    {
                      city: 'Madrid',
                      country_code: 'ES',
                      province_code: 'M',
                      type: 'city',
                    },
                    {
                      city: 'Madrid',
                      country_code: 'ES',
                      province_code: 'M',
                      type: 'zip',
                      zip: '28013',
                    },
                  ],
                },
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });
    });

    describe('having ids and no inclusion filter', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          ids: ['10000000-0000-4000-8000-000000000001'],
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query service zones by id without a geo zone filter', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              id: {
                in: ['10000000-0000-4000-8000-000000000001'],
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });
    });

    describe('having explicit empty ids', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          ids: [],
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query service zones with an empty id list', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              id: {
                in: [],
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });
    });

    describe('having no ids and no inclusion filter', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({});
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query service zones without an id or geo zone filter', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {},
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });
    });

    describe('having ids and fulfillment set ids', () => {
      let queryFixture: ServiceZoneFindQuery;

      beforeAll(() => {
        queryFixture = new ServiceZoneFindQuery({
          fulfillmentSetIds: ['30000000-0000-4000-8000-000000000001'],
          ids: ['10000000-0000-4000-8000-000000000001'],
        });
      });

      describe('when called', () => {
        beforeAll(async () => {
          await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should query service zones by id within the fulfillment sets', () => {
          const expected: Prisma.ServiceZoneFindManyArgs = {
            where: {
              fulfillment_set_id: {
                in: ['30000000-0000-4000-8000-000000000001'],
              },
              id: {
                in: ['10000000-0000-4000-8000-000000000001'],
              },
            },
          };

          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockRejectedValueOnce(buildUnreachableDatabaseError());

          try {
            await serviceZonePersistencePrismaAdapter.findMany(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ServiceZonePersistenceUnavailableError', () => {
          expect(ServiceZonePersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe.each<[string, () => Promise<void>]>([
    [
      '.createMany',
      async (): Promise<void> =>
        serviceZonePersistencePrismaAdapter.createMany(
          new CreateManyServiceZoneCommand({
            serviceZones: [
              {
                fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
                geoZones: [],
                id: '10000000-0000-4000-8000-000000000001',
                name: 'Iberia',
              },
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          }),
        ),
    ],
    [
      '.deleteMany',
      async (): Promise<void> =>
        serviceZonePersistencePrismaAdapter.deleteMany(
          new DeleteManyServiceZoneCommand({
            fulfillmentSetId: FulfillmentSetFixtures.any.id,
            ids: ['10000000-0000-4000-8000-000000000001'],
            storeId: FulfillmentSetFixtures.any.storeId,
          }),
        ),
    ],
  ])('%s', (_: string, call: () => Promise<void>) => {
    describe('having a service zone', () => {
      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          transactionMock.mockRejectedValueOnce(
            buildUnreachableDatabaseError(),
          );

          try {
            await call();
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ServiceZonePersistenceUnavailableError', () => {
          expect(ServiceZonePersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.search', () => {
    describe('having no name', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await serviceZonePersistencePrismaAdapter.search({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            ids: undefined,
            limit: 10,
            nameLike: undefined,
            offset: 0,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.serviceZone.findMany() without a name filter', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 0,
            take: 10,
            where: {
              fulfillment_set_id: ServiceZoneFixtures.any.fulfillmentSetId,
            },
          });
        });
      });
    });

    describe('having ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await serviceZonePersistencePrismaAdapter.search({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            ids: [ServiceZoneFixtures.any.id],
            limit: 1,
            nameLike: undefined,
            offset: 0,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.serviceZone.findMany() with an id filter', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 0,
            take: 1,
            where: {
              fulfillment_set_id: ServiceZoneFixtures.any.fulfillmentSetId,
              id: { in: [ServiceZoneFixtures.any.id] },
            },
          });
        });
      });
    });

    describe('having a name with LIKE wildcards', () => {
      let criteriaFixture: ServiceZoneSearchCriteria;

      beforeAll(() => {
        criteriaFixture = {
          fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
          ids: undefined,
          limit: 10,
          nameLike: '50%_off',
          offset: 20,
        };
      });

      describe('when called', () => {
        let serviceZoneFixture: ServiceZone;
        let result: unknown;

        beforeAll(async () => {
          serviceZoneFixture = ServiceZoneFixtures.any;

          findManyMock.mockResolvedValueOnce([
            {
              created_at: new Date('2026-12-01T00:00:00.000Z'),
              fulfillment_set_id: serviceZoneFixture.fulfillmentSetId,
              id: serviceZoneFixture.id,
              name: serviceZoneFixture.name,
              updated_at: new Date('2026-12-01T00:00:00.000Z'),
            },
          ]);

          result =
            await serviceZonePersistencePrismaAdapter.search(criteriaFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.serviceZone.findMany()', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
            skip: 20,
            take: 10,
            where: {
              fulfillment_set_id: ServiceZoneFixtures.any.fulfillmentSetId,
              name: {
                contains: '50\\%\\_off',
                mode: 'insensitive',
              },
            },
          });
        });

        it('should return the service zones', () => {
          expect(result).toStrictEqual([serviceZoneFixture]);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockRejectedValueOnce(buildUnreachableDatabaseError());

          try {
            await serviceZonePersistencePrismaAdapter.search(criteriaFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ServiceZonePersistenceUnavailableError', () => {
          expect(ServiceZonePersistenceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

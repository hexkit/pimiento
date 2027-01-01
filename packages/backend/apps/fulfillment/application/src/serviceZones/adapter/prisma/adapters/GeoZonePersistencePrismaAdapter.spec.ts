import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { FulfillmentSetFixtures } from '../../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { GeoZoneFixtures } from '../../../application/fixtures/GeoZoneFixtures.js';
import { ServiceZoneFixtures } from '../../../application/fixtures/ServiceZoneFixtures.js';
import { AddGeoZonesCommand } from '../../../application/models/AddGeoZonesCommand.js';
import { DeleteGeoZoneCommand } from '../../../application/models/DeleteGeoZoneCommand.js';
import { GeoZoneFindQuery } from '../../../application/models/GeoZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../../../application/models/ServiceZoneNotFoundError.js';
import { ServiceZonePersistenceUnavailableError } from '../../../application/models/ServiceZonePersistenceUnavailableError.js';
import { type GeoZone } from '../../../domain/models/GeoZone.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { GeoZonePersistencePrismaAdapter } from './GeoZonePersistencePrismaAdapter.js';

const CREATED_AT: Date = new Date('2026-12-20T00:00:00.000Z');

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

function buildAddGeoZonesCommand(): AddGeoZonesCommand {
  return new AddGeoZonesCommand({
    fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
    geoZones: [
      {
        country_code: 'ES',
        id: GeoZoneFixtures.withTypeCountry.id,
        type: GeoZoneType.country,
      },
      {
        country_code: 'ES',
        id: GeoZoneFixtures.withTypeProvince.id,
        province_code: 'M',
        type: GeoZoneType.province,
      },
      {
        city: 'Madrid',
        country_code: 'ES',
        id: GeoZoneFixtures.withTypeCity.id,
        province_code: 'M',
        type: GeoZoneType.city,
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
  });
}

function buildGeoZoneRow(geoZone: GeoZone): Record<string, unknown> {
  return {
    city: 'city' in geoZone ? geoZone.city : null,
    country_code: geoZone.country_code,
    created_at: CREATED_AT,
    id: geoZone.id,
    normalized_zip: 'zip' in geoZone ? geoZone.zip : null,
    province_code: 'province_code' in geoZone ? geoZone.province_code : null,
    service_zone_id: geoZone.serviceZone.id,
    serviceZone: {
      created_at: CREATED_AT,
      fulfillment_set_id: geoZone.serviceZone.fulfillmentSetId,
      id: geoZone.serviceZone.id,
      name: geoZone.serviceZone.name,
      updated_at: CREATED_AT,
    },
    type: geoZone.type,
    updated_at: CREATED_AT,
    zip: 'zip' in geoZone ? geoZone.zip : null,
  };
}

describe(GeoZonePersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let geoZonePersistencePrismaAdapter: GeoZonePersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();

    geoZonePersistencePrismaAdapter = new GeoZonePersistencePrismaAdapter({
      geoZone: {
        createMany: createManyMock,
        deleteMany: deleteManyMock,
        findMany: findManyMock,
      },
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having a geo zone of each type', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await geoZonePersistencePrismaAdapter.createMany(
            buildAddGeoZonesCommand(),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.geoZone.createMany()', () => {
          const expected: Prisma.GeoZoneCreateManyArgs = {
            data: [
              {
                country_code: 'ES',
                id: GeoZoneFixtures.withTypeCountry.id,
                service_zone_id: ServiceZoneFixtures.any.id,
                type: 'country',
              },
              {
                country_code: 'ES',
                id: GeoZoneFixtures.withTypeProvince.id,
                province_code: 'M',
                service_zone_id: ServiceZoneFixtures.any.id,
                type: 'province',
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                id: GeoZoneFixtures.withTypeCity.id,
                province_code: 'M',
                service_zone_id: ServiceZoneFixtures.any.id,
                type: 'city',
              },
              {
                city: 'Madrid',
                country_code: 'ES',
                id: GeoZoneFixtures.withTypeZip.id,
                province_code: 'M',
                service_zone_id: ServiceZoneFixtures.any.id,
                type: 'zip',
                zip: '28013',
              },
            ],
          };

          expect(createManyMock).toHaveBeenCalledExactlyOnceWith(expected);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, unknown, (error: unknown) => boolean]>([
        [
          'the service zone is gone',
          buildKnownRequestError('P2003'),
          ServiceZoneNotFoundError.is,
        ],
        [
          'the database is unreachable',
          buildKnownRequestError('P1001'),
          ServiceZonePersistenceUnavailableError.is,
        ],
      ])(
        'when called, and %s',
        (
          _: string,
          errorFixture: unknown,
          isExpectedError: (error: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            createManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await geoZonePersistencePrismaAdapter.createMany(
                buildAddGeoZonesCommand(),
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

      describe('when called, and prisma rejects with another error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('create rejected');

          createManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await geoZonePersistencePrismaAdapter.createMany(
              buildAddGeoZonesCommand(),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should rethrow the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.delete', () => {
    describe('having a geo zone', () => {
      let commandFixture: DeleteGeoZoneCommand;

      beforeAll(() => {
        commandFixture = new DeleteGeoZoneCommand({
          fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
          id: GeoZoneFixtures.any.id,
          serviceZoneId: ServiceZoneFixtures.any.id,
          storeId: FulfillmentSetFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await geoZonePersistencePrismaAdapter.delete(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.geoZone.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: GeoZoneFixtures.any.id,
              service_zone_id: ServiceZoneFixtures.any.id,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          deleteManyMock.mockRejectedValueOnce(buildKnownRequestError('P1001'));

          try {
            await geoZonePersistencePrismaAdapter.delete(commandFixture);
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

  describe('.findMany', () => {
    describe.each<[string, GeoZoneFindQuery, Prisma.GeoZoneWhereInput]>([
      [
        'ids and service zone ids',
        new GeoZoneFindQuery({
          filters: {
            ids: [GeoZoneFixtures.any.id],
            serviceZoneIds: [ServiceZoneFixtures.any.id],
          },
        }),
        {
          id: { in: [GeoZoneFixtures.any.id] },
          service_zone_id: { in: [ServiceZoneFixtures.any.id] },
        },
      ],
      ['no criteria', new GeoZoneFindQuery({ filters: {} }), {}],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: GeoZoneFindQuery,
        expectedWhere: Prisma.GeoZoneWhereInput,
      ) => {
        describe('when called', () => {
          let geoZonesFixture: GeoZone[];
          let result: unknown;

          beforeAll(async () => {
            geoZonesFixture = [
              GeoZoneFixtures.withTypeCountry,
              GeoZoneFixtures.withTypeProvince,
              GeoZoneFixtures.withTypeCity,
              GeoZoneFixtures.withTypeZip,
            ];

            findManyMock.mockResolvedValueOnce(
              geoZonesFixture.map(buildGeoZoneRow),
            );

            result =
              await geoZonePersistencePrismaAdapter.findMany(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.geoZone.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              include: {
                serviceZone: true,
              },
              orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the geo zones', () => {
            expect(result).toStrictEqual(geoZonesFixture);
          });
        });
      },
    );

    describe('having a stored zip geo zone without a zip', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              ...buildGeoZoneRow(GeoZoneFixtures.withTypeZip),
              zip: null,
            },
          ]);

          try {
            await geoZonePersistencePrismaAdapter.findMany(
              new GeoZoneFindQuery({ filters: {} }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an Error naming the column', () => {
          expect(thrown).toBeInstanceOf(Error);
          expect((thrown as Error).message).toBe(
            'Geo zone column zip is unexpectedly null',
          );
        });
      });
    });

    describe('having a query', () => {
      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockRejectedValueOnce(buildKnownRequestError('P1001'));

          try {
            await geoZonePersistencePrismaAdapter.findMany(
              new GeoZoneFindQuery({ filters: {} }),
            );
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

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await geoZonePersistencePrismaAdapter.findMany(
            new GeoZoneFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.geoZone.findMany() with the page', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            include: { serviceZone: true },
            orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
            skip: 40,
            take: 20,
            where: {},
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let queryFixture: GeoZoneFindQuery;

      beforeAll(() => {
        queryFixture = new GeoZoneFindQuery({
          filters: { ids: [GeoZoneFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            buildGeoZoneRow(GeoZoneFixtures.any),
          ]);

          result = await geoZonePersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(GeoZoneFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result = await geoZonePersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});

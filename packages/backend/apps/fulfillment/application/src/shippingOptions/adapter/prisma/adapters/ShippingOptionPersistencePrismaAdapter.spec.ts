import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { ServiceZoneNotFoundError } from '../../../../serviceZones/application/models/ServiceZoneNotFoundError.js';
import { ShippingProfileNotFoundError } from '../../../../shippingProfiles/application/models/ShippingProfileNotFoundError.js';
import { ShippingOptionFixtures } from '../../../application/fixtures/ShippingOptionFixtures.js';
import { type PricedShippingOption } from '../../../application/models/PricedShippingOption.js';
import { ShippingOptionFindQuery } from '../../../application/models/ShippingOptionFindQuery.js';
import { ShippingOptionNotFoundError } from '../../../application/models/ShippingOptionNotFoundError.js';
import { ShippingOptionPersistenceUnavailableError } from '../../../application/models/ShippingOptionPersistenceUnavailableError.js';
import { UpdateShippingOptionCommand } from '../../../application/models/UpdateShippingOptionCommand.js';
import { type ShippingOption } from '../../../domain/models/ShippingOption.js';
import { SHIPPING_OPTION_INCLUDE } from '../data/shippingOptionInclude.js';
import { ShippingOptionPersistencePrismaAdapter } from './ShippingOptionPersistencePrismaAdapter.js';

function buildForeignKeyError(
  index: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code: 'P2003',
    meta: { driverAdapterError: { cause: { constraint: { index } } } },
  });
}

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

function buildUpdateError(code: string): Prisma.PrismaClientKnownRequestError {
  return code === 'P2003'
    ? buildForeignKeyError('ShippingOption_service_zone_id_fkey')
    : buildKnownRequestError(code);
}

describe(ShippingOptionPersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let shippingOptionPersistencePrismaAdapter: ShippingOptionPersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    shippingOptionPersistencePrismaAdapter =
      new ShippingOptionPersistencePrismaAdapter({
        shippingOption: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
          update: updateMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having shipping options', () => {
      let shippingOptionsFixture: PricedShippingOption[];

      beforeAll(() => {
        shippingOptionsFixture = [ShippingOptionFixtures.anyPriced];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result = await shippingOptionPersistencePrismaAdapter.createMany(
            shippingOptionsFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingOption.createMany()', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: ShippingOptionFixtures.any.id,
                name: ShippingOptionFixtures.any.name,
                price_set_id: ShippingOptionFixtures.any.priceSetId,
                service_zone_id: ShippingOptionFixtures.any.serviceZoneId,
                shipping_profile_id:
                  ShippingOptionFixtures.any.shippingProfileId,
                store_id: ShippingOptionFixtures.any.storeId,
              },
            ],
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, () => unknown, (thrown: unknown) => boolean]>([
        [
          'a service zone foreign key violation',
          () => buildForeignKeyError('ShippingOption_service_zone_id_fkey'),
          (thrown: unknown): boolean => ServiceZoneNotFoundError.is(thrown),
        ],
        [
          'a shipping profile foreign key violation',
          () => buildForeignKeyError('ShippingOption_shipping_profile_id_fkey'),
          (thrown: unknown): boolean => ShippingProfileNotFoundError.is(thrown),
        ],
        [
          'a foreign key violation without a constraint',
          () => buildKnownRequestError('P2003'),
          (thrown: unknown): boolean => ShippingProfileNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            ShippingOptionPersistenceUnavailableError.is(thrown),
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          buildErrorFixture: () => unknown,
          isExpectedError: (thrown: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            createManyMock.mockRejectedValueOnce(buildErrorFixture());

            try {
              await shippingOptionPersistencePrismaAdapter.createMany(
                shippingOptionsFixture,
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
          errorFixture = new Error('prisma rejected');

          createManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await shippingOptionPersistencePrismaAdapter.createMany(
              shippingOptionsFixture,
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

    describe('having no shipping options', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await shippingOptionPersistencePrismaAdapter.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.shippingOption.createMany()', () => {
          expect(createManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          deleteManyMock.mockResolvedValueOnce({ count: 1 });

          result = await shippingOptionPersistencePrismaAdapter.deleteMany([
            ShippingOptionFixtures.any.id,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingOption.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: {
                in: [ShippingOptionFixtures.any.id],
              },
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
            await shippingOptionPersistencePrismaAdapter.deleteMany([
              ShippingOptionFixtures.any.id,
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingOptionPersistenceUnavailableError', () => {
          expect(ShippingOptionPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await shippingOptionPersistencePrismaAdapter.deleteMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.shippingOption.deleteMany()', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, ShippingOptionFindQuery, Prisma.ShippingOptionWhereInput]
    >([
      [
        'ids',
        new ShippingOptionFindQuery({
          filters: { ids: [ShippingOptionFixtures.any.id] },
        }),
        { id: { in: [ShippingOptionFixtures.any.id] } },
      ],
      [
        'ids and store ids',
        new ShippingOptionFindQuery({
          filters: {
            ids: [ShippingOptionFixtures.any.id],
            storeIds: [ShippingOptionFixtures.any.storeId],
          },
        }),
        {
          id: { in: [ShippingOptionFixtures.any.id] },
          store_id: { in: [ShippingOptionFixtures.any.storeId] },
        },
      ],
      ['no ids', new ShippingOptionFindQuery({ filters: {} }), {}],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ShippingOptionFindQuery,
        expectedWhere: Prisma.ShippingOptionWhereInput,
      ) => {
        describe('when called', () => {
          let shippingOptionFixture: ShippingOption;
          let result: unknown;

          beforeAll(async () => {
            shippingOptionFixture = ShippingOptionFixtures.any;

            findManyMock.mockResolvedValueOnce([
              {
                created_at: shippingOptionFixture.createdAt,
                id: shippingOptionFixture.id,
                name: shippingOptionFixture.name,
                price_set_id: shippingOptionFixture.priceSetId,
                service_zone_id: shippingOptionFixture.serviceZoneId,
                serviceZone: {
                  fulfillmentSet: {
                    stock_location_id: shippingOptionFixture.stockLocationId,
                  },
                },
                shipping_profile_id: shippingOptionFixture.shippingProfileId,
                store_id: shippingOptionFixture.storeId,
                updated_at: shippingOptionFixture.updatedAt,
              },
            ]);

            result =
              await shippingOptionPersistencePrismaAdapter.findMany(
                queryFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.shippingOption.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              include: SHIPPING_OPTION_INCLUDE,
              orderBy: [{ name: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the shipping options', () => {
            expect(result).toStrictEqual([shippingOptionFixture]);
          });
        });
      },
    );

    describe('having ids', () => {
      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockRejectedValueOnce(buildKnownRequestError('P1001'));

          try {
            await shippingOptionPersistencePrismaAdapter.findMany(
              new ShippingOptionFindQuery({
                filters: {
                  ids: [ShippingOptionFixtures.any.id],
                },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingOptionPersistenceUnavailableError', () => {
          expect(ShippingOptionPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await shippingOptionPersistencePrismaAdapter.findMany(
            new ShippingOptionFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingOption.findMany() with the page', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            include: SHIPPING_OPTION_INCLUDE,
            orderBy: [{ name: 'asc' }, { id: 'asc' }],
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
      let queryFixture: ShippingOptionFindQuery;

      beforeAll(() => {
        queryFixture = new ShippingOptionFindQuery({
          filters: { ids: [ShippingOptionFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              created_at: ShippingOptionFixtures.any.createdAt,
              id: ShippingOptionFixtures.any.id,
              name: ShippingOptionFixtures.any.name,
              price_set_id: ShippingOptionFixtures.any.priceSetId,
              service_zone_id: ShippingOptionFixtures.any.serviceZoneId,
              serviceZone: {
                fulfillmentSet: {
                  stock_location_id: ShippingOptionFixtures.any.stockLocationId,
                },
              },
              shipping_profile_id: ShippingOptionFixtures.any.shippingProfileId,
              store_id: ShippingOptionFixtures.any.storeId,
              updated_at: ShippingOptionFixtures.any.updatedAt,
            },
          ]);

          result =
            await shippingOptionPersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(ShippingOptionFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await shippingOptionPersistencePrismaAdapter.findOne(queryFixture);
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

  describe('.update', () => {
    describe('having a command', () => {
      let commandFixture: UpdateShippingOptionCommand;

      beforeAll(() => {
        commandFixture = new UpdateShippingOptionCommand({
          id: ShippingOptionFixtures.any.id,
          name: 'Economy',
          serviceZoneId: ShippingOptionFixtures.any.serviceZoneId,
          shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
          storeId: ShippingOptionFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          updateMock.mockResolvedValueOnce({});

          result =
            await shippingOptionPersistencePrismaAdapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingOption.update() scoped to the store and the shipping profile', () => {
          expect(updateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              name: 'Economy',
              service_zone_id: ShippingOptionFixtures.any.serviceZoneId,
              updated_at: expect.any(Date),
            },
            where: {
              id: ShippingOptionFixtures.any.id,
              shipping_profile_id: ShippingOptionFixtures.any.shippingProfileId,
              store_id: ShippingOptionFixtures.any.storeId,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, string, (thrown: unknown) => boolean]>([
        [
          'a deleted service zone',
          'P2003',
          (thrown: unknown): boolean => ServiceZoneNotFoundError.is(thrown),
        ],
        [
          'no matching row',
          'P2025',
          (thrown: unknown): boolean => ShippingOptionNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          'P1001',
          (thrown: unknown): boolean =>
            ShippingOptionPersistenceUnavailableError.is(thrown),
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorCode: string,
          isExpectedError: (thrown: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            updateMock.mockRejectedValueOnce(buildUpdateError(errorCode));

            try {
              await shippingOptionPersistencePrismaAdapter.update(
                commandFixture,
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
    });

    describe('having a command without a name nor a service zone', () => {
      describe('when called', () => {
        beforeAll(async () => {
          updateMock.mockResolvedValueOnce({});

          await shippingOptionPersistencePrismaAdapter.update(
            new UpdateShippingOptionCommand({
              id: ShippingOptionFixtures.any.id,
              shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
              storeId: ShippingOptionFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should only update the update date', () => {
          expect(updateMock).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
              data: { updated_at: expect.any(Date) },
            }),
          );
        });
      });
    });
  });
});

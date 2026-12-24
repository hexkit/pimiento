import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { ShippingProfileFixtures } from '../../../application/fixtures/ShippingProfileFixtures.js';
import { CreateManyShippingProfileCommand } from '../../../application/models/CreateManyShippingProfileCommand.js';
import { DeleteManyShippingProfileCommand } from '../../../application/models/DeleteManyShippingProfileCommand.js';
import { ShippingProfileFindQuery } from '../../../application/models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../../../application/models/ShippingProfileNotFoundError.js';
import { ShippingProfilePersistenceUnavailableError } from '../../../application/models/ShippingProfilePersistenceUnavailableError.js';
import { UpdateShippingProfileCommand } from '../../../application/models/UpdateShippingProfileCommand.js';
import { type ShippingProfile } from '../../../domain/models/ShippingProfile.js';
import { ShippingProfilePersistencePrismaAdapter } from './ShippingProfilePersistencePrismaAdapter.js';

function buildKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
  });
}

describe(ShippingProfilePersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let shippingProfilePersistencePrismaAdapter: ShippingProfilePersistencePrismaAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    findManyMock = vitest.fn();
    updateMock = vitest.fn();

    shippingProfilePersistencePrismaAdapter =
      new ShippingProfilePersistencePrismaAdapter({
        shippingProfile: {
          createMany: createManyMock,
          deleteMany: deleteManyMock,
          findMany: findManyMock,
          update: updateMock,
        },
      } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having shipping profiles', () => {
      let commandFixture: CreateManyShippingProfileCommand;

      beforeAll(() => {
        commandFixture = new CreateManyShippingProfileCommand([
          {
            id: ShippingProfileFixtures.any.id,
            name: ShippingProfileFixtures.any.name,
            storeId: ShippingProfileFixtures.any.storeId,
          },
        ]);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          createManyMock.mockResolvedValueOnce({ count: 1 });

          result =
            await shippingProfilePersistencePrismaAdapter.createMany(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingProfile.createMany()', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: ShippingProfileFixtures.any.id,
                name: ShippingProfileFixtures.any.name,
                store_id: ShippingProfileFixtures.any.storeId,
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
          'a foreign key violation',
          () => buildKnownRequestError('P2003'),
          (thrown: unknown): boolean => StoreNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          () => buildKnownRequestError('P1001'),
          (thrown: unknown): boolean =>
            ShippingProfilePersistenceUnavailableError.is(thrown),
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
              await shippingProfilePersistencePrismaAdapter.createMany(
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

      describe('when called, and prisma rejects with another error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('prisma rejected');

          createManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await shippingProfilePersistencePrismaAdapter.createMany(
              commandFixture,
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

    describe('having no shipping profiles', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await shippingProfilePersistencePrismaAdapter.createMany(
            new CreateManyShippingProfileCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.shippingProfile.createMany()', () => {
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

          result = await shippingProfilePersistencePrismaAdapter.deleteMany(
            new DeleteManyShippingProfileCommand({
              ids: [ShippingProfileFixtures.any.id],
              storeId: ShippingProfileFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingProfile.deleteMany()', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: {
                in: [ShippingProfileFixtures.any.id],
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
            await shippingProfilePersistencePrismaAdapter.deleteMany(
              new DeleteManyShippingProfileCommand({
                ids: [ShippingProfileFixtures.any.id],
                storeId: ShippingProfileFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingProfilePersistenceUnavailableError', () => {
          expect(ShippingProfilePersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });

      describe('when called, and a shipping option was created meanwhile', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = buildKnownRequestError('P2003');

          deleteManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await shippingProfilePersistencePrismaAdapter.deleteMany(
              new DeleteManyShippingProfileCommand({
                ids: [ShippingProfileFixtures.any.id],
                storeId: ShippingProfileFixtures.any.storeId,
              }),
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

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await shippingProfilePersistencePrismaAdapter.deleteMany(
            new DeleteManyShippingProfileCommand({
              ids: [],
              storeId: ShippingProfileFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prismaClient.shippingProfile.deleteMany()', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, ShippingProfileFindQuery, Prisma.ShippingProfileWhereInput]
    >([
      [
        'ids',
        new ShippingProfileFindQuery({
          filters: { ids: [ShippingProfileFixtures.any.id] },
        }),
        { id: { in: [ShippingProfileFixtures.any.id] } },
      ],
      [
        'ids and store ids',
        new ShippingProfileFindQuery({
          filters: {
            ids: [ShippingProfileFixtures.any.id],
            storeIds: [ShippingProfileFixtures.any.storeId],
          },
        }),
        {
          id: { in: [ShippingProfileFixtures.any.id] },
          store_id: { in: [ShippingProfileFixtures.any.storeId] },
        },
      ],
      ['no ids', new ShippingProfileFindQuery({ filters: {} }), {}],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ShippingProfileFindQuery,
        expectedWhere: Prisma.ShippingProfileWhereInput,
      ) => {
        describe('when called', () => {
          let shippingProfileFixture: ShippingProfile;
          let result: unknown;

          beforeAll(async () => {
            shippingProfileFixture = ShippingProfileFixtures.any;

            findManyMock.mockResolvedValueOnce([
              {
                created_at: shippingProfileFixture.createdAt,
                id: shippingProfileFixture.id,
                name: shippingProfileFixture.name,
                store_id: shippingProfileFixture.storeId,
                updated_at: shippingProfileFixture.updatedAt,
              },
            ]);

            result =
              await shippingProfilePersistencePrismaAdapter.findMany(
                queryFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call prismaClient.shippingProfile.findMany()', () => {
            expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
              orderBy: [{ name: 'asc' }, { id: 'asc' }],
              where: expectedWhere,
            });
          });

          it('should return the shipping profiles', () => {
            expect(result).toStrictEqual([shippingProfileFixture]);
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
            await shippingProfilePersistencePrismaAdapter.findMany(
              new ShippingProfileFindQuery({
                filters: {
                  ids: [ShippingProfileFixtures.any.id],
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

        it('should throw a ShippingProfilePersistenceUnavailableError', () => {
          expect(ShippingProfilePersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });

    describe('having a pagination', () => {
      describe('when called', () => {
        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          await shippingProfilePersistencePrismaAdapter.findMany(
            new ShippingProfileFindQuery({
              filters: {},
              pagination: { page: 3, pageSize: 20 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingProfile.findMany() with the page', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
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
      let queryFixture: ShippingProfileFindQuery;

      beforeAll(() => {
        queryFixture = new ShippingProfileFindQuery({
          filters: { ids: [ShippingProfileFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            {
              created_at: ShippingProfileFixtures.any.createdAt,
              id: ShippingProfileFixtures.any.id,
              name: ShippingProfileFixtures.any.name,
              store_id: ShippingProfileFixtures.any.storeId,
              updated_at: ShippingProfileFixtures.any.updatedAt,
            },
          ]);

          result =
            await shippingProfilePersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(ShippingProfileFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await shippingProfilePersistencePrismaAdapter.findOne(queryFixture);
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
      let commandFixture: UpdateShippingProfileCommand;

      beforeAll(() => {
        commandFixture = new UpdateShippingProfileCommand({
          id: ShippingProfileFixtures.any.id,
          name: 'Fragile',
          storeId: ShippingProfileFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          updateMock.mockResolvedValueOnce({});

          result =
            await shippingProfilePersistencePrismaAdapter.update(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call prismaClient.shippingProfile.update() scoped to the store', () => {
          expect(updateMock).toHaveBeenCalledExactlyOnceWith({
            data: { name: 'Fragile' },
            where: {
              id: ShippingProfileFixtures.any.id,
              store_id: ShippingProfileFixtures.any.storeId,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, string, (thrown: unknown) => boolean]>([
        [
          'no matching row',
          'P2025',
          (thrown: unknown): boolean => ShippingProfileNotFoundError.is(thrown),
        ],
        [
          'an unreachable database',
          'P1001',
          (thrown: unknown): boolean =>
            ShippingProfilePersistenceUnavailableError.is(thrown),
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
            updateMock.mockRejectedValueOnce(buildKnownRequestError(errorCode));

            try {
              await shippingProfilePersistencePrismaAdapter.update(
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
  });
});

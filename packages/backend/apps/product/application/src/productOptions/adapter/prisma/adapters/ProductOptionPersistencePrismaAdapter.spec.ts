import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { ProductOptionFixtures } from '../../../application/fixtures/ProductOptionFixtures.js';
import { CreateManyProductOptionCommand } from '../../../application/models/CreateManyProductOptionCommand.js';
import { DeleteManyProductOptionCommand } from '../../../application/models/DeleteManyProductOptionCommand.js';
import { ProductOptionFindQuery } from '../../../application/models/ProductOptionFindQuery.js';
import { ProductOptionInUseError } from '../../../application/models/ProductOptionInUseError.js';
import { ProductOptionNotFoundError } from '../../../application/models/ProductOptionNotFoundError.js';
import { ProductOptionPersistenceUnavailableError } from '../../../application/models/ProductOptionPersistenceUnavailableError.js';
import { UpdateProductOptionCommand } from '../../../application/models/UpdateProductOptionCommand.js';
import { ProductOptionPersistencePrismaAdapter } from './ProductOptionPersistencePrismaAdapter.js';

function buildKnownRequestError(
  code: string,
  constraint?: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('known request error', {
    clientVersion: '7.10.1',
    code,
    meta: {
      driverAdapterError: { cause: { constraint: { index: constraint } } },
    },
  });
}

describe(ProductOptionPersistencePrismaAdapter, () => {
  let productOptionCreateManyMock: ReturnType<typeof vitest.fn>;
  let productOptionDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productOptionFindManyMock: ReturnType<typeof vitest.fn>;
  let productOptionUpdateMock: ReturnType<typeof vitest.fn>;
  let productOptionValueCreateMock: ReturnType<typeof vitest.fn>;
  let productOptionValueCreateManyMock: ReturnType<typeof vitest.fn>;
  let productOptionValueDeleteManyMock: ReturnType<typeof vitest.fn>;
  let productOptionValueUpdateMock: ReturnType<typeof vitest.fn>;
  let adapter: ProductOptionPersistencePrismaAdapter;

  beforeAll(() => {
    productOptionCreateManyMock = vitest.fn();
    productOptionDeleteManyMock = vitest.fn();
    productOptionFindManyMock = vitest.fn();
    productOptionUpdateMock = vitest.fn();
    productOptionValueCreateMock = vitest.fn();
    productOptionValueCreateManyMock = vitest.fn();
    productOptionValueDeleteManyMock = vitest.fn();
    productOptionValueUpdateMock = vitest.fn();

    const client: object = {
      productOption: {
        createMany: productOptionCreateManyMock,
        deleteMany: productOptionDeleteManyMock,
        findMany: productOptionFindManyMock,
        update: productOptionUpdateMock,
      },
      productOptionValue: {
        create: productOptionValueCreateMock,
        createMany: productOptionValueCreateManyMock,
        deleteMany: productOptionValueDeleteManyMock,
        update: productOptionValueUpdateMock,
      },
    };

    adapter = new ProductOptionPersistencePrismaAdapter({
      ...client,
      $transaction: async (
        operation:
          | Promise<unknown>[]
          | ((transaction: object) => Promise<unknown>),
      ): Promise<unknown> =>
        Array.isArray(operation) ? Promise.all(operation) : operation(client),
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having options', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.createMany(
            new CreateManyProductOptionCommand([
              {
                id: ProductOptionFixtures.any.id,
                storeId: ProductOptionFixtures.any.storeId,
                title: 'Size',
                values: [
                  { id: 'value-1', value: 'S' },
                  { id: 'value-2', value: 'M' },
                ],
              },
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create the options', () => {
          expect(productOptionCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: ProductOptionFixtures.any.id,
                is_exclusive: false,
                store_id: ProductOptionFixtures.any.storeId,
                title: 'Size',
              },
            ],
          });
        });

        it('should create the values in order', () => {
          expect(
            productOptionValueCreateManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                id: 'value-1',
                option_id: ProductOptionFixtures.any.id,
                rank: 0,
                value: 'S',
              },
              {
                id: 'value-2',
                option_id: ProductOptionFixtures.any.id,
                rank: 1,
                value: 'M',
              },
            ],
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'a missing store',
          buildKnownRequestError('P2003', 'ProductOption_store_id_fkey'),
          StoreNotFoundError.is,
        ],
        [
          'an unreachable database',
          buildKnownRequestError('P1001'),
          ProductOptionPersistenceUnavailableError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productOptionCreateManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.createMany(
                new CreateManyProductOptionCommand([
                  {
                    id: ProductOptionFixtures.any.id,
                    storeId: ProductOptionFixtures.any.storeId,
                    title: 'Size',
                    values: [
                      { id: 'value-1', value: 'S' },
                      { id: 'value-2', value: 'M' },
                    ],
                  },
                ]),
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

    describe('having no options', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.createMany(new CreateManyProductOptionCommand([]));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productOptionCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.deleteMany(
            new DeleteManyProductOptionCommand({
              ids: [ProductOptionFixtures.any.id],
              storeId: ProductOptionFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the options of the store', () => {
          expect(productOptionDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: { in: [ProductOptionFixtures.any.id] },
              store_id: { in: [ProductOptionFixtures.any.storeId] },
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'an option a product uses',
          buildKnownRequestError(
            'P2003',
            'ProductProductOption_option_id_fkey',
          ),
          ProductOptionInUseError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productOptionDeleteManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.deleteMany(
                new DeleteManyProductOptionCommand({
                  ids: [ProductOptionFixtures.any.id],
                  storeId: ProductOptionFixtures.any.storeId,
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

      describe('when called, and prisma rejects with another error', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('prisma rejected');
          productOptionDeleteManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await adapter.deleteMany(
              new DeleteManyProductOptionCommand({
                ids: [ProductOptionFixtures.any.id],
                storeId: ProductOptionFixtures.any.storeId,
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
          await adapter.deleteMany(
            new DeleteManyProductOptionCommand({
              ids: [],
              storeId: ProductOptionFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call prisma', () => {
          expect(productOptionDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having ids and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionFindManyMock.mockResolvedValueOnce([
            {
              created_at: ProductOptionFixtures.any.createdAt,
              id: ProductOptionFixtures.any.id,
              is_exclusive: false,
              store_id: ProductOptionFixtures.any.storeId,
              title: ProductOptionFixtures.any.title,
              updated_at: ProductOptionFixtures.any.updatedAt,
              values: ProductOptionFixtures.any.values,
            },
          ]);

          result = await adapter.findMany(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the page', () => {
          expect(productOptionFindManyMock).toHaveBeenCalledExactlyOnceWith({
            include: { values: { orderBy: [{ rank: 'asc' }, { id: 'asc' }] } },
            orderBy: [{ title: 'asc' }, { id: 'asc' }],
            skip: 5,
            take: 5,
            where: { id: { in: [ProductOptionFixtures.any.id] } },
          });
        });

        it('should return the entities', () => {
          expect(result).toStrictEqual([ProductOptionFixtures.any]);
        });
      });

      describe('when called, and the database is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productOptionFindManyMock.mockRejectedValueOnce(
            buildKnownRequestError('P1001'),
          );

          try {
            await adapter.findMany(
              new ProductOptionFindQuery({
                filters: { ids: [ProductOptionFixtures.any.id] },
                pagination: { page: 2, pageSize: 5 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionPersistenceUnavailableError', () => {
          expect(ProductOptionPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having ids', () => {
      describe('when called, and there is a match', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionFindManyMock.mockResolvedValueOnce([
            {
              created_at: ProductOptionFixtures.any.createdAt,
              id: ProductOptionFixtures.any.id,
              is_exclusive: false,
              store_id: ProductOptionFixtures.any.storeId,
              title: ProductOptionFixtures.any.title,
              updated_at: ProductOptionFixtures.any.updatedAt,
              values: ProductOptionFixtures.any.values,
            },
          ]);

          result = await adapter.findOne(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ProductOptionFixtures.any);
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionFindManyMock.mockResolvedValueOnce([]);

          result = await adapter.findOne(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
              pagination: { page: 2, pageSize: 5 },
            }),
          );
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
    describe('having a kept value and a new value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await adapter.update(
            new UpdateProductOptionCommand({
              id: ProductOptionFixtures.any.id,
              storeId: ProductOptionFixtures.any.storeId,
              title: undefined,
              values: [
                { id: 'value-1', value: 'S' },
                { id: undefined, value: 'L' },
              ],
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should touch the option', () => {
          expect(productOptionUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { updated_at: expect.any(Date) },
            where: {
              id: ProductOptionFixtures.any.id,
              store_id: ProductOptionFixtures.any.storeId,
            },
          });
        });

        it('should delete the other values', () => {
          expect(
            productOptionValueDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              id: { notIn: ['value-1'] },
              option_id: ProductOptionFixtures.any.id,
            },
          });
        });

        it('should update the kept value', () => {
          expect(productOptionValueUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { rank: 0, value: 'S' },
            where: { id: 'value-1', option_id: ProductOptionFixtures.any.id },
          });
        });

        it('should create the new value', () => {
          expect(productOptionValueCreateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              option_id: ProductOptionFixtures.any.id,
              rank: 1,
              value: 'L',
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'no option',
          buildKnownRequestError('P2025'),
          ProductOptionNotFoundError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productOptionUpdateMock.mockRejectedValueOnce(errorFixture);

            try {
              await adapter.update(
                new UpdateProductOptionCommand({
                  id: ProductOptionFixtures.any.id,
                  storeId: ProductOptionFixtures.any.storeId,
                  title: undefined,
                  values: [
                    { id: 'value-1', value: 'S' },
                    { id: undefined, value: 'L' },
                  ],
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

      describe.each<[string, Error, (value: unknown) => boolean]>([
        [
          'a value a product offers',
          buildKnownRequestError(
            'P2003',
            'ProductProductOptionValue_option_value_id_option_id_fkey',
          ),
          ProductOptionInUseError.is,
        ],
      ])(
        'when called, and prisma rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (value: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            productOptionValueDeleteManyMock.mockRejectedValueOnce(
              errorFixture,
            );

            try {
              await adapter.update(
                new UpdateProductOptionCommand({
                  id: ProductOptionFixtures.any.id,
                  storeId: ProductOptionFixtures.any.storeId,
                  title: undefined,
                  values: [
                    { id: 'value-1', value: 'S' },
                    { id: undefined, value: 'L' },
                  ],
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
    });

    describe('having a title only', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.update(
            new UpdateProductOptionCommand({
              id: ProductOptionFixtures.any.id,
              storeId: ProductOptionFixtures.any.storeId,
              title: 'Shoe size',
              values: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the title', () => {
          expect(productOptionUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { title: 'Shoe size', updated_at: expect.any(Date) },
            where: {
              id: ProductOptionFixtures.any.id,
              store_id: ProductOptionFixtures.any.storeId,
            },
          });
        });

        it('should not change the values', () => {
          expect(productOptionValueDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });
});

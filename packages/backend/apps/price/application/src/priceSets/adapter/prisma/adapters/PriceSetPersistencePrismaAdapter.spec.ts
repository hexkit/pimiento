import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { CurrencyNotFoundError } from '../../../../currencies/application/models/CurrencyNotFoundError.js';
import {
  Prisma,
  type PriceSet as PrismaPriceSet,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { CreateManyPriceSetCommandFixtures } from '../../../application/fixtures/CreateManyPriceSetCommandFixtures.js';
import { PriceFixtures } from '../../../application/fixtures/PriceFixtures.js';
import { PriceSetFixtures } from '../../../application/fixtures/PriceSetFixtures.js';
import { UpdatePriceSetCommandFixtures } from '../../../application/fixtures/UpdatePriceSetCommandFixtures.js';
import { DeleteManyPriceSetCommand } from '../../../application/models/DeleteManyPriceSetCommand.js';
import { PriceSetFindQuery } from '../../../application/models/PriceSetFindQuery.js';
import { PriceSetNotFoundError } from '../../../application/models/PriceSetNotFoundError.js';
import { PriceSetPersistenceUnavailableError } from '../../../application/models/PriceSetPersistenceUnavailableError.js';
import { type PriceSet } from '../../../domain/models/PriceSet.js';
import { PriceSetPersistencePrismaAdapter } from './PriceSetPersistencePrismaAdapter.js';

function knownRequestError(code: string): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
  });
}

function priceSetRow(priceSet: PriceSet): PrismaPriceSet {
  return {
    created_at: priceSet.createdAt,
    id: priceSet.id,
    updated_at: priceSet.updatedAt,
  };
}

describe(PriceSetPersistencePrismaAdapter, () => {
  let priceCreateManyMock: ReturnType<typeof vitest.fn>;
  let priceDeleteManyMock: ReturnType<typeof vitest.fn>;
  let priceSetCreateManyMock: ReturnType<typeof vitest.fn>;
  let priceSetDeleteManyMock: ReturnType<typeof vitest.fn>;
  let priceSetFindManyMock: ReturnType<typeof vitest.fn>;
  let priceSetUpdateMock: ReturnType<typeof vitest.fn>;
  let transactionMock: ReturnType<typeof vitest.fn>;
  let priceSetPersistencePrismaAdapter: PriceSetPersistencePrismaAdapter;

  beforeAll(() => {
    priceCreateManyMock = vitest.fn();
    priceDeleteManyMock = vitest.fn();
    priceSetCreateManyMock = vitest.fn();
    priceSetDeleteManyMock = vitest.fn();
    priceSetFindManyMock = vitest.fn();
    priceSetUpdateMock = vitest.fn();
    transactionMock = vitest.fn(
      async (
        callback: (transactionClient: unknown) => Promise<void>,
      ): Promise<void> =>
        callback({
          price: {
            createMany: priceCreateManyMock,
            deleteMany: priceDeleteManyMock,
          },
          priceSet: {
            createMany: priceSetCreateManyMock,
            update: priceSetUpdateMock,
          },
        }),
    );

    priceSetPersistencePrismaAdapter = new PriceSetPersistencePrismaAdapter({
      $transaction: transactionMock,
      priceSet: {
        deleteMany: priceSetDeleteManyMock,
        findMany: priceSetFindManyMock,
      },
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having no price sets', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.createMany(
            CreateManyPriceSetCommandFixtures.withNoPriceSets,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not open a transaction', () => {
          expect(transactionMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a price set with no prices', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.createMany(
            CreateManyPriceSetCommandFixtures.withNoPrices,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceSet.createMany()', () => {
          expect(priceSetCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [{ id: PriceSetFixtures.any.id }],
          });
        });

        it('should not call price.createMany()', () => {
          expect(priceCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having price sets with prices', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.createMany(
            CreateManyPriceSetCommandFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should open one transaction', () => {
          expect(transactionMock).toHaveBeenCalledTimes(1);
        });

        it('should call priceSet.createMany()', () => {
          expect(priceSetCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              { id: PriceSetFixtures.any.id },
              { id: PriceSetFixtures.another.id },
            ],
          });
        });

        it('should call price.createMany()', () => {
          expect(priceCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                currency_code: PriceFixtures.any.currencyCode,
                decimals: PriceFixtures.any.decimals,
                id: PriceFixtures.any.id,
                price_set_id: PriceFixtures.any.priceSetId,
                value: PriceFixtures.any.value,
              },
              {
                currency_code: PriceFixtures.withCurrencyCodeEur.currencyCode,
                decimals: PriceFixtures.withCurrencyCodeEur.decimals,
                id: PriceFixtures.withCurrencyCodeEur.id,
                price_set_id: PriceFixtures.withCurrencyCodeEur.priceSetId,
                value: PriceFixtures.withCurrencyCodeEur.value,
              },
            ],
          });
        });
      });

      describe.each<[string, Error, (error: unknown) => boolean]>([
        [
          'a foreign key error',
          knownRequestError('P2003'),
          (error: unknown): boolean => CurrencyNotFoundError.is(error),
        ],
        [
          'an unavailable error',
          knownRequestError('P1001'),
          (error: unknown): boolean =>
            PriceSetPersistenceUnavailableError.is(error),
        ],
      ])(
        'when called, and price.createMany() rejects with %s',
        (
          _: string,
          errorFixture: Error,
          isExpectedError: (error: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            priceCreateManyMock.mockRejectedValueOnce(errorFixture);

            try {
              await priceSetPersistencePrismaAdapter.createMany(
                CreateManyPriceSetCommandFixtures.any,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the application error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });

          it('should keep the cause', () => {
            expect(thrown).toMatchObject({ cause: errorFixture });
          });
        },
      );

      describe('when called, and price.createMany() rejects with an unexpected error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('error fixture');
          priceCreateManyMock.mockRejectedValueOnce(errorFixture);

          try {
            await priceSetPersistencePrismaAdapter.createMany(
              CreateManyPriceSetCommandFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.deleteMany(
            new DeleteManyPriceSetCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceSet.deleteMany()', () => {
          expect(priceSetDeleteManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having ids', () => {
      let commandFixture: DeleteManyPriceSetCommand;

      beforeAll(() => {
        commandFixture = new DeleteManyPriceSetCommand([
          PriceSetFixtures.any.id,
        ]);
      });

      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.deleteMany(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceSet.deleteMany()', () => {
          expect(priceSetDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { id: { in: [PriceSetFixtures.any.id] } },
          });
        });
      });

      describe('when called, and priceSet.deleteMany() rejects with an unavailable error', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceSetDeleteManyMock.mockRejectedValueOnce(
            knownRequestError('P1001'),
          );

          try {
            await priceSetPersistencePrismaAdapter.deleteMany(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PriceSetPersistenceUnavailableError', () => {
          expect(thrown).toBeInstanceOf(PriceSetPersistenceUnavailableError);
        });
      });
    });
  });

  describe('.findMany', () => {
    let queryFixture: PriceSetFindQuery;

    beforeAll(() => {
      queryFixture = new PriceSetFindQuery({
        filters: { ids: [PriceSetFixtures.any.id] },
      });
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceSetFindManyMock.mockResolvedValueOnce([
          priceSetRow(PriceSetFixtures.any),
        ]);

        result = await priceSetPersistencePrismaAdapter.findMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceSet.findMany()', () => {
        expect(priceSetFindManyMock).toHaveBeenCalledExactlyOnceWith({
          where: { id: { in: [PriceSetFixtures.any.id] } },
        });
      });

      it('should return the price sets', () => {
        expect(result).toStrictEqual([PriceSetFixtures.any]);
      });
    });

    describe('when called, and priceSet.findMany() rejects with an unavailable error', () => {
      let thrown: unknown;

      beforeAll(async () => {
        priceSetFindManyMock.mockRejectedValueOnce(knownRequestError('P1001'));

        try {
          await priceSetPersistencePrismaAdapter.findMany(queryFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw PriceSetPersistenceUnavailableError', () => {
        expect(thrown).toBeInstanceOf(PriceSetPersistenceUnavailableError);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, PriceSet[], PriceSet | null]>([
      ['a price set', [PriceSetFixtures.any], PriceSetFixtures.any],
      ['no price set', [], null],
    ])(
      'when called, and priceSet.findMany() returns %s',
      (_: string, priceSetsFixture: PriceSet[], expected: PriceSet | null) => {
        let result: unknown;

        beforeAll(async () => {
          priceSetFindManyMock.mockResolvedValueOnce(
            priceSetsFixture.map(priceSetRow),
          );

          result = await priceSetPersistencePrismaAdapter.findOne(
            new PriceSetFindQuery({
              filters: { ids: [PriceSetFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });

  describe('.update', () => {
    describe('having prices', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.update(
            UpdatePriceSetCommandFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should open one transaction', () => {
          expect(transactionMock).toHaveBeenCalledTimes(1);
        });

        it('should call priceSet.update()', () => {
          expect(priceSetUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: { updated_at: expect.any(Date) as Date },
            where: { id: PriceSetFixtures.any.id },
          });
        });

        it('should call price.deleteMany()', () => {
          expect(priceDeleteManyMock).toHaveBeenCalledExactlyOnceWith({
            where: { price_set_id: PriceSetFixtures.any.id },
          });
        });

        it('should call price.createMany()', () => {
          expect(priceCreateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                currency_code: PriceFixtures.any.currencyCode,
                decimals: PriceFixtures.any.decimals,
                id: PriceFixtures.any.id,
                price_set_id: PriceFixtures.any.priceSetId,
                value: PriceFixtures.any.value,
              },
            ],
          });
        });
      });

      describe('when called, and priceSet.update() rejects with a not found error', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceSetUpdateMock.mockRejectedValueOnce(knownRequestError('P2025'));

          try {
            await priceSetPersistencePrismaAdapter.update(
              UpdatePriceSetCommandFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PriceSetNotFoundError', () => {
          expect(thrown).toBeInstanceOf(PriceSetNotFoundError);
        });
      });

      describe('when called, and price.createMany() rejects with a foreign key error', () => {
        let thrown: unknown;

        beforeAll(async () => {
          priceCreateManyMock.mockRejectedValueOnce(knownRequestError('P2003'));

          try {
            await priceSetPersistencePrismaAdapter.update(
              UpdatePriceSetCommandFixtures.any,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw CurrencyNotFoundError', () => {
          expect(thrown).toBeInstanceOf(CurrencyNotFoundError);
        });
      });
    });

    describe('having no prices', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetPersistencePrismaAdapter.update(
            UpdatePriceSetCommandFixtures.withNoPrices,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call price.deleteMany()', () => {
          expect(priceDeleteManyMock).toHaveBeenCalledTimes(1);
        });

        it('should not call price.createMany()', () => {
          expect(priceCreateManyMock).not.toHaveBeenCalled();
        });
      });
    });
  });
});

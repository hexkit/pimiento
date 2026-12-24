import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { CurrencyFixtures } from '../../../application/fixtures/CurrencyFixtures.js';
import { CreateManyCurrencyCommand } from '../../../application/models/CreateManyCurrencyCommand.js';
import { CurrencyCodeAlreadyUsedError } from '../../../application/models/CurrencyCodeAlreadyUsedError.js';
import { CurrencyFindQuery } from '../../../application/models/CurrencyFindQuery.js';
import { CurrencyInUseError } from '../../../application/models/CurrencyInUseError.js';
import { CurrencyNotFoundError } from '../../../application/models/CurrencyNotFoundError.js';
import { CurrencySymbolAlreadyUsedError } from '../../../application/models/CurrencySymbolAlreadyUsedError.js';
import { type CurrencyToUpdate } from '../../../application/models/CurrencyToUpdate.js';
import { DeleteCurrencyCommand } from '../../../application/models/DeleteCurrencyCommand.js';
import { UpdateCurrencyCommand } from '../../../application/models/UpdateCurrencyCommand.js';
import { type Currency } from '../../../domain/models/Currency.js';
import { CurrencyPersistencePrismaAdapter } from './CurrencyPersistencePrismaAdapter.js';

function knownRequestError(
  code: string,
  meta: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
    meta,
  });
}

function uniqueConstraintError(
  constraint: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return knownRequestError('P2002', {
    driverAdapterError: {
      cause: {
        constraint,
        kind: 'UniqueConstraintViolation',
      },
    },
  });
}

function currencyRow(currency: Currency): {
  code: string;
  created_at: Date;
  decimal_digits: number;
  id: string;
  name: string;
  native_symbol: string;
  symbol: string;
  updated_at: Date;
} {
  return {
    code: currency.code,
    created_at: new Date('2026-12-09T00:00:00.000Z'),
    decimal_digits: currency.decimal_digits,
    id: currency.id,
    name: currency.name,
    native_symbol: currency.native_symbol,
    symbol: currency.symbol,
    updated_at: new Date('2026-12-09T00:00:00.000Z'),
  };
}

function toUpdateCurrencyCommand(
  currency: CurrencyToUpdate,
): UpdateCurrencyCommand {
  return new UpdateCurrencyCommand(
    new CurrencyFindQuery({
      filters: {
        codes: [currency.code],
      },
    }),
    currency,
  );
}

describe(CurrencyPersistencePrismaAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let currencyPersistencePrismaAdapter: CurrencyPersistencePrismaAdapter;
  let deleteMock: ReturnType<typeof vitest.fn>;
  let findManyMock: ReturnType<typeof vitest.fn>;
  let updateManyMock: ReturnType<typeof vitest.fn>;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteMock = vitest.fn();
    findManyMock = vitest.fn();
    updateManyMock = vitest.fn();

    currencyPersistencePrismaAdapter = new CurrencyPersistencePrismaAdapter({
      currency: {
        createMany: createManyMock,
        delete: deleteMock,
        findMany: findManyMock,
        updateMany: updateManyMock,
      },
    } as unknown as PrismaClient);
  });

  describe('.createMany', () => {
    describe('having currencies', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([
            CurrencyFixtures.any,
            CurrencyFixtures.euro,
          ]);
          createManyMock.mockResolvedValueOnce({});

          await currencyPersistencePrismaAdapter.createMany(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.createMany() with every currency, including code', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
            data: [
              {
                code: CurrencyFixtures.any.code,
                decimal_digits: CurrencyFixtures.any.decimal_digits,
                id: CurrencyFixtures.any.id,
                name: CurrencyFixtures.any.name,
                native_symbol: CurrencyFixtures.any.native_symbol,
                symbol: CurrencyFixtures.any.symbol,
              },
              {
                code: CurrencyFixtures.euro.code,
                decimal_digits: CurrencyFixtures.euro.decimal_digits,
                id: CurrencyFixtures.euro.id,
                name: CurrencyFixtures.euro.name,
                native_symbol: CurrencyFixtures.euro.native_symbol,
                symbol: CurrencyFixtures.euro.symbol,
              },
            ],
          });
        });
      });
    });

    describe('having no currencies', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create nothing', () => {
          expect(result).toBeUndefined();
          expect(createManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('when called, and prisma rejects P2002 on code', () => {
      let commandFixture: CreateManyCurrencyCommand;
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        commandFixture = new CreateManyCurrencyCommand([CurrencyFixtures.any]);
        prismaErrorFixture = knownRequestError('P2002', {
          target: ['code'],
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencyCodeAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencyCodeAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 on code as a string target', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2002', {
          target: 'code',
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencyCodeAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencyCodeAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 on symbol', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2002', {
          target: ['symbol'],
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencySymbolAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencySymbolAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 on another target', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2002', {
          target: ['native_symbol'],
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(prismaErrorFixture);
      });
    });

    describe('when called, and prisma rejects P2002 without a field target', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2002', {
          target: 1,
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(prismaErrorFixture);
      });
    });

    describe('when called, and prisma rejects P2002 with a driver adapter code index', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = uniqueConstraintError({
          index: 'Currency_code_key',
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencyCodeAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencyCodeAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 with a driver adapter symbol index', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = uniqueConstraintError({
          index: 'Currency_symbol_key',
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencySymbolAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencySymbolAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 with driver adapter constrained fields', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = uniqueConstraintError({
          fields: ['symbol'],
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencySymbolAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencySymbolAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 with a driver adapter distinct index', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = uniqueConstraintError({
          index: 'Currency_native_symbol_key',
        });
        createManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(prismaErrorFixture);
      });
    });

    describe('when called, and prisma rejects an error', () => {
      let portErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        portErrorFixture = new Error('database unavailable');
        createManyMock.mockRejectedValueOnce(portErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(portErrorFixture);
      });
    });

    describe('when called, and prisma rejects a non-error', () => {
      let thrown: unknown;

      beforeAll(async () => {
        createManyMock.mockRejectedValueOnce('database down');

        try {
          await currencyPersistencePrismaAdapter.createMany(
            new CreateManyCurrencyCommand([CurrencyFixtures.any]),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with an error caused by the rejection', () => {
        expect(thrown).toBeInstanceOf(Error);
        expect((thrown as Error).cause).toBe('database down');
      });
    });
  });

  describe('.update', () => {
    describe('having a command with every field', () => {
      describe('when called', () => {
        let commandFixture: UpdateCurrencyCommand;

        beforeAll(async () => {
          commandFixture = toUpdateCurrencyCommand(
            CurrencyFixtures.withSubmittedValuesToUpdate,
          );
          updateManyMock.mockResolvedValueOnce({ count: 1 });

          await currencyPersistencePrismaAdapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.updateMany() with every field', () => {
          expect(updateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              decimal_digits: commandFixture.decimal_digits,
              name: commandFixture.name,
              native_symbol: commandFixture.native_symbol,
              symbol: commandFixture.symbol,
            },
            where: {
              code: {
                in: [CurrencyFixtures.any.code],
              },
            },
          });
        });
      });
    });

    describe('having a command with only a name', () => {
      describe('when called', () => {
        let commandFixture: UpdateCurrencyCommand;

        beforeAll(async () => {
          commandFixture = toUpdateCurrencyCommand(
            CurrencyFixtures.withOnlyNameToUpdate,
          );
          updateManyMock.mockResolvedValueOnce({ count: 1 });

          await currencyPersistencePrismaAdapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.updateMany() with only the name', () => {
          expect(updateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              name: commandFixture.name,
            },
            where: {
              code: {
                in: [CurrencyFixtures.any.code],
              },
            },
          });
        });
      });
    });

    describe('having a command with no values', () => {
      describe('when called', () => {
        let commandFixture: UpdateCurrencyCommand;

        beforeAll(async () => {
          commandFixture = toUpdateCurrencyCommand(
            CurrencyFixtures.withNoValuesToUpdate,
          );
          updateManyMock.mockResolvedValueOnce({ count: 1 });

          await currencyPersistencePrismaAdapter.update(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.updateMany() with no field', () => {
          expect(updateManyMock).toHaveBeenCalledExactlyOnceWith({
            data: {},
            where: {
              code: {
                in: [CurrencyFixtures.any.code],
              },
            },
          });
        });
      });
    });

    describe('when called, and prisma rejects P2002 on symbol', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2002', {
          target: ['symbol'],
        });
        updateManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.update(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withSubmittedValuesToUpdate,
            ),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencySymbolAlreadyUsedError', () => {
        expect(thrown).toBeInstanceOf(CurrencySymbolAlreadyUsedError);
      });
    });

    describe('when called, and prisma rejects P2002 on code', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2002', {
          target: ['code'],
        });
        updateManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.update(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withSubmittedValuesToUpdate,
            ),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(prismaErrorFixture);
      });
    });

    describe('when called, and prisma rejects P2025', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2025', {
          modelName: 'Currency',
        });
        updateManyMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.update(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withSubmittedValuesToUpdate,
            ),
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

    describe('when called, and prisma rejects an error', () => {
      let portErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        portErrorFixture = new Error('database unavailable');
        updateManyMock.mockRejectedValueOnce(portErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.update(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withSubmittedValuesToUpdate,
            ),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(portErrorFixture);
      });
    });
  });

  describe('.delete', () => {
    describe('when called', () => {
      let commandFixture: DeleteCurrencyCommand;

      beforeAll(async () => {
        commandFixture = new DeleteCurrencyCommand(CurrencyFixtures.any.id);
        deleteMock.mockResolvedValueOnce({});

        await currencyPersistencePrismaAdapter.delete(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currency.delete()', () => {
        expect(deleteMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: commandFixture.id,
          },
        });
      });
    });

    describe('when called, and prisma rejects P2003', () => {
      let thrown: unknown;

      beforeAll(async () => {
        deleteMock.mockRejectedValueOnce(
          knownRequestError('P2003', {
            modelName: 'Currency',
          }),
        );

        try {
          await currencyPersistencePrismaAdapter.delete(
            new DeleteCurrencyCommand(CurrencyFixtures.any.id),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw CurrencyInUseError', () => {
        expect(thrown).toBeInstanceOf(CurrencyInUseError);
      });
    });

    describe('when called, and prisma rejects P2025', () => {
      let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
      let thrown: unknown;

      beforeAll(async () => {
        prismaErrorFixture = knownRequestError('P2025', {
          modelName: 'Currency',
        });
        deleteMock.mockRejectedValueOnce(prismaErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.delete(
            new DeleteCurrencyCommand(CurrencyFixtures.any.id),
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

    describe('when called, and prisma rejects an error', () => {
      let portErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        portErrorFixture = new Error('database unavailable');
        deleteMock.mockRejectedValueOnce(portErrorFixture);

        try {
          await currencyPersistencePrismaAdapter.delete(
            new DeleteCurrencyCommand(CurrencyFixtures.any.id),
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the prisma error', () => {
        expect(thrown).toBe(portErrorFixture);
      });
    });
  });

  describe('.findMany', () => {
    describe('having one code', () => {
      describe('when called, and a row is found', () => {
        let currencyFixture: Currency;
        let queryFixture: CurrencyFindQuery;
        let result: unknown;

        beforeAll(async () => {
          currencyFixture = CurrencyFixtures.any;
          queryFixture = new CurrencyFindQuery({
            filters: {
              codes: [currencyFixture.code],
            },
          });
          findManyMock.mockResolvedValueOnce([currencyRow(currencyFixture)]);

          result =
            await currencyPersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.findMany() for that code', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: { code: 'asc' },
            where: {
              code: {
                in: [currencyFixture.code],
              },
            },
          });
        });

        it('should return the currencies without timestamps', () => {
          expect(result).toStrictEqual([currencyFixture]);
        });
      });
    });

    describe('having more than one code', () => {
      describe('when called, and rows are found', () => {
        let currenciesFixture: Currency[];
        let queryFixture: CurrencyFindQuery;
        let result: unknown;

        beforeAll(async () => {
          currenciesFixture = [
            CurrencyFixtures.any,
            CurrencyFixtures.withCodeUppercase,
          ];
          queryFixture = new CurrencyFindQuery({
            filters: {
              codes: currenciesFixture.map(
                (currency: Currency): string => currency.code,
              ),
            },
          });
          findManyMock.mockResolvedValueOnce(
            currenciesFixture.map(currencyRow),
          );

          result =
            await currencyPersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.findMany() for those codes', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: { code: 'asc' },
            where: {
              code: {
                in: ['usd', 'USD'],
              },
            },
          });
        });

        it('should return the currencies without timestamps', () => {
          expect(result).toStrictEqual(currenciesFixture);
        });
      });
    });

    describe('having no codes', () => {
      describe('when called', () => {
        let queryFixture: CurrencyFindQuery;

        beforeAll(async () => {
          queryFixture = new CurrencyFindQuery({ filters: {} });
          findManyMock.mockResolvedValueOnce([]);

          await currencyPersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.findMany() without a code filter', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: { code: 'asc' },
            where: {},
          });
        });
      });
    });

    describe('having an empty code list', () => {
      describe('when called', () => {
        let queryFixture: CurrencyFindQuery;
        let result: unknown;

        beforeAll(async () => {
          queryFixture = new CurrencyFindQuery({
            filters: {
              codes: [],
            },
          });
          findManyMock.mockResolvedValueOnce([]);

          result =
            await currencyPersistencePrismaAdapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currency.findMany() with an empty code list', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            orderBy: { code: 'asc' },
            where: {
              code: {
                in: [],
              },
            },
          });
        });

        it('should return no currencies', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let queryFixture: CurrencyFindQuery;

      beforeAll(() => {
        queryFixture = new CurrencyFindQuery({
          filters: { ids: [CurrencyFixtures.any.id] },
        });
      });

      describe('when called, and rows match', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            currencyRow(CurrencyFixtures.any),
          ]);

          result = await currencyPersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first result', () => {
          expect(result).toStrictEqual(CurrencyFixtures.any);
        });
      });

      describe('when called, and no row matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result = await currencyPersistencePrismaAdapter.findOne(queryFixture);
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

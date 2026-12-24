import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Currency as PrismaCurrency,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { type CreateCurrencyCommand } from '../../../application/models/CreateCurrencyCommand.js';
import { type CreateManyCurrencyCommand } from '../../../application/models/CreateManyCurrencyCommand.js';
import { CurrencyCodeAlreadyUsedError } from '../../../application/models/CurrencyCodeAlreadyUsedError.js';
import { type CurrencyFindQuery } from '../../../application/models/CurrencyFindQuery.js';
import { CurrencyInUseError } from '../../../application/models/CurrencyInUseError.js';
import { CurrencyNotFoundError } from '../../../application/models/CurrencyNotFoundError.js';
import { CurrencySymbolAlreadyUsedError } from '../../../application/models/CurrencySymbolAlreadyUsedError.js';
import { type DeleteCurrencyCommand } from '../../../application/models/DeleteCurrencyCommand.js';
import { type UpdateCurrencyCommand } from '../../../application/models/UpdateCurrencyCommand.js';
import { type CurrencyPersistenceOutputPort } from '../../../application/ports/CurrencyPersistenceOutputPort.js';
import { type Currency } from '../../../domain/models/Currency.js';
import { CurrencyWhereInputFromFindFiltersBuilder } from '../builders/CurrencyWhereInputFromFindFiltersBuilder.js';

const CURRENCY_UNIQUE_CONSTRAINT_INDEXES = {
  code: 'Currency_code_key',
  symbol: 'Currency_symbol_key',
};

interface PersistenceErrorMapping {
  inUse: boolean;
  notFound: boolean;
  uniqueCode: boolean;
  uniqueSymbol: boolean;
}

@injectable()
export class CurrencyPersistencePrismaAdapter implements CurrencyPersistenceOutputPort {
  readonly #currencyWhereInputBuilder: CurrencyWhereInputFromFindFiltersBuilder =
    new CurrencyWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyCurrencyCommand): Promise<void> {
    if (command.currencies.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.currency.createMany({
        data: command.currencies.map(
          (
            currency: CreateCurrencyCommand,
          ): Prisma.CurrencyCreateManyInput => ({
            code: currency.code,
            decimal_digits: currency.decimal_digits,
            id: currency.id,
            name: currency.name,
            native_symbol: currency.native_symbol,
            symbol: currency.symbol,
          }),
        ),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        inUse: false,
        notFound: false,
        uniqueCode: true,
        uniqueSymbol: true,
      });
    }
  }

  public async delete(command: DeleteCurrencyCommand): Promise<void> {
    try {
      await this.#prismaClient.currency.delete({
        where: {
          id: command.id,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        inUse: true,
        notFound: true,
        uniqueCode: false,
        uniqueSymbol: false,
      });
    }
  }

  public async findMany(query: CurrencyFindQuery): Promise<Currency[]> {
    const rows: PrismaCurrency[] = await this.#prismaClient.currency.findMany({
      orderBy: { code: 'asc' },
      where: this.#currencyWhereInputBuilder.build(query.filters),
    });

    return rows.map((row: PrismaCurrency): Currency => this.#toCurrency(row));
  }

  public async findOne(query: CurrencyFindQuery): Promise<Currency | null> {
    const [currency]: Currency[] = await this.findMany(query);

    return currency ?? null;
  }

  public async update(command: UpdateCurrencyCommand): Promise<void> {
    try {
      await this.#prismaClient.currency.updateMany({
        data: this.#toCurrencyUpdateManyInput(command),
        where: this.#currencyWhereInputBuilder.build(command.query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        inUse: false,
        notFound: true,
        uniqueCode: false,
        uniqueSymbol: true,
      });
    }
  }

  #isStringArray(value: unknown): value is readonly string[] {
    return (
      Array.isArray(value) &&
      value.every((entry: unknown): boolean => typeof entry === 'string')
    );
  }

  #isUniqueConstraint(
    error: Prisma.PrismaClientKnownRequestError,
    field: 'code' | 'symbol',
  ): boolean {
    if (error.code !== 'P2002') {
      return false;
    }

    const constraint: unknown = this.#toDriverAdapterConstraint(error);

    if (constraint !== undefined) {
      return this.#matchesUniqueConstraint(constraint, field);
    }

    return this.#matchesUniqueTarget(error.meta?.['target'], field);
  }

  #matchesUniqueConstraint(
    constraint: unknown,
    field: 'code' | 'symbol',
  ): boolean {
    if (typeof constraint !== 'object' || constraint === null) {
      return false;
    }

    const { fields, index }: { fields?: unknown; index?: unknown } =
      constraint as { fields?: unknown; index?: unknown };

    if (this.#isStringArray(fields)) {
      return fields.includes(field);
    }

    if (typeof index === 'string') {
      return index === CURRENCY_UNIQUE_CONSTRAINT_INDEXES[field];
    }

    return false;
  }

  #matchesUniqueTarget(target: unknown, field: 'code' | 'symbol'): boolean {
    if (typeof target === 'string') {
      return target === field;
    }

    if (!this.#isStringArray(target)) {
      return false;
    }

    return target.includes(field);
  }

  #toDriverAdapterConstraint(
    error: Prisma.PrismaClientKnownRequestError,
  ): unknown {
    const driverAdapterError: unknown = error.meta?.['driverAdapterError'];

    if (typeof driverAdapterError !== 'object' || driverAdapterError === null) {
      return undefined;
    }

    const { cause }: { cause?: unknown } = driverAdapterError as {
      cause?: unknown;
    };

    if (typeof cause !== 'object' || cause === null) {
      return undefined;
    }

    const { constraint }: { constraint?: unknown } = cause as {
      constraint?: unknown;
    };

    return constraint;
  }

  #toCurrency(row: PrismaCurrency): Currency {
    return {
      code: row.code,
      decimal_digits: row.decimal_digits,
      id: row.id,
      name: row.name,
      native_symbol: row.native_symbol,
      symbol: row.symbol,
    };
  }

  #toCurrencyUpdateManyInput(
    command: UpdateCurrencyCommand,
  ): Prisma.CurrencyUpdateManyMutationInput {
    const data: Prisma.CurrencyUpdateManyMutationInput = {};

    if (command.decimal_digits !== undefined) {
      data.decimal_digits = command.decimal_digits;
    }

    if (command.name !== undefined) {
      data.name = command.name;
    }

    if (command.native_symbol !== undefined) {
      data.native_symbol = command.native_symbol;
    }

    if (command.symbol !== undefined) {
      data.symbol = command.symbol;
    }

    return data;
  }

  #toPersistenceError(error: unknown, mapping: PersistenceErrorMapping): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (mapping.uniqueCode && this.#isUniqueConstraint(error, 'code')) {
        return new CurrencyCodeAlreadyUsedError(error);
      }

      if (mapping.uniqueSymbol && this.#isUniqueConstraint(error, 'symbol')) {
        return new CurrencySymbolAlreadyUsedError(error);
      }

      if (mapping.inUse && error.code === 'P2003') {
        return new CurrencyInUseError(error);
      }

      if (mapping.notFound && error.code === 'P2025') {
        return new CurrencyNotFoundError(error);
      }
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error('Currency persistence failed', { cause: error });
  }
}

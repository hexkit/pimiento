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
import { type CurrencyFindByIdQuery } from '../../../application/models/CurrencyFindByIdQuery.js';
import { type CurrencyFindQuery } from '../../../application/models/CurrencyFindQuery.js';
import { CurrencyNotFoundError } from '../../../application/models/CurrencyNotFoundError.js';
import { CurrencySymbolAlreadyUsedError } from '../../../application/models/CurrencySymbolAlreadyUsedError.js';
import { type DeleteCurrencyCommand } from '../../../application/models/DeleteCurrencyCommand.js';
import { type UpdateCurrencyCommand } from '../../../application/models/UpdateCurrencyCommand.js';
import { type CurrencyPersistenceOutputPort } from '../../../application/ports/CurrencyPersistenceOutputPort.js';
import { type Currency } from '../../../domain/models/Currency.js';

interface PersistenceErrorMapping {
  notFound: boolean;
  uniqueCode: boolean;
  uniqueSymbol: boolean;
}

@injectable()
export class CurrencyPersistencePrismaAdapter implements CurrencyPersistenceOutputPort {
  constructor(
    @injectPrismaClient
    private readonly prismaClient: PrismaClient,
  ) {}

  public async createMany(command: CreateManyCurrencyCommand): Promise<void> {
    if (command.currencies.length === 0) {
      return;
    }

    try {
      await this.prismaClient.currency.createMany({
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
        notFound: false,
        uniqueCode: true,
        uniqueSymbol: true,
      });
    }
  }

  public async delete(command: DeleteCurrencyCommand): Promise<void> {
    try {
      await this.prismaClient.currency.delete({
        where: {
          id: command.id,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        notFound: true,
        uniqueCode: false,
        uniqueSymbol: false,
      });
    }
  }

  public async findByCodes(query: CurrencyFindQuery): Promise<Currency[]> {
    const rows: PrismaCurrency[] = await this.prismaClient.currency.findMany({
      where: this.#toWhereInput(query),
    });

    return rows.map((row: PrismaCurrency): Currency => this.#toCurrency(row));
  }

  public async findById(
    query: CurrencyFindByIdQuery,
  ): Promise<Currency | null> {
    const row: PrismaCurrency | null =
      await this.prismaClient.currency.findUnique({
        where: {
          id: query.id,
        },
      });

    if (row === null) {
      return null;
    }

    return this.#toCurrency(row);
  }

  public async update(command: UpdateCurrencyCommand): Promise<void> {
    try {
      await this.prismaClient.currency.updateMany({
        data: this.#toCurrencyUpdateManyInput(command),
        where: this.#toWhereInput(command.query),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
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

    const target: unknown = error.meta?.['target'];

    if (typeof target === 'string') {
      return target === field;
    }

    if (!this.#isStringArray(target)) {
      return false;
    }

    return target.includes(field);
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

      if (mapping.notFound && error.code === 'P2025') {
        return new CurrencyNotFoundError(error);
      }
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error('Currency persistence failed', { cause: error });
  }

  #toWhereInput(query: CurrencyFindQuery): Prisma.CurrencyWhereInput {
    const where: Prisma.CurrencyWhereInput = {};

    if (query.codes !== undefined) {
      where.code = {
        in: [...query.codes],
      };
    }

    return where;
  }
}

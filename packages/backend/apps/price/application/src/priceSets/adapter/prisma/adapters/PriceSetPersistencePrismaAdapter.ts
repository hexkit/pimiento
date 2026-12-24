import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import { CurrencyNotFoundError } from '../../../../currencies/application/models/CurrencyNotFoundError.js';
import {
  Prisma,
  type PriceSet as PrismaPriceSet,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type CreateManyPriceSetCommand } from '../../../application/models/CreateManyPriceSetCommand.js';
import { type CreatePriceCommand } from '../../../application/models/CreatePriceCommand.js';
import { type CreatePriceSetCommand } from '../../../application/models/CreatePriceSetCommand.js';
import { type DeleteManyPriceSetCommand } from '../../../application/models/DeleteManyPriceSetCommand.js';
import { type PriceSetFindQuery } from '../../../application/models/PriceSetFindQuery.js';
import { PriceSetNotFoundError } from '../../../application/models/PriceSetNotFoundError.js';
import { PriceSetPersistenceUnavailableError } from '../../../application/models/PriceSetPersistenceUnavailableError.js';
import { type UpdatePriceSetCommand } from '../../../application/models/UpdatePriceSetCommand.js';
import { type PriceSetPersistenceOutputPort } from '../../../application/ports/PriceSetPersistenceOutputPort.js';
import { type PriceSet } from '../../../domain/models/PriceSet.js';
import { PriceSetWhereInputFromFindFiltersBuilder } from '../builders/PriceSetWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';

@injectable()
export class PriceSetPersistencePrismaAdapter implements PriceSetPersistenceOutputPort {
  readonly #priceSetWhereInputBuilder: PriceSetWhereInputFromFindFiltersBuilder =
    new PriceSetWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyPriceSetCommand): Promise<void> {
    if (command.priceSets.length === 0) {
      return;
    }

    const prices: Prisma.PriceCreateManyInput[] = command.priceSets.flatMap(
      (priceSet: CreatePriceSetCommand): Prisma.PriceCreateManyInput[] =>
        priceSet.prices.map(
          (price: CreatePriceCommand): Prisma.PriceCreateManyInput =>
            this.#toPriceCreateManyInput(price),
        ),
    );

    try {
      await this.#prismaClient.$transaction(
        async (transactionClient): Promise<void> => {
          await transactionClient.priceSet.createMany({
            data: command.priceSets.map(
              (
                priceSet: CreatePriceSetCommand,
              ): Prisma.PriceSetCreateManyInput => ({
                id: priceSet.id,
              }),
            ),
          });

          if (prices.length > 0) {
            await transactionClient.price.createMany({
              data: prices,
            });
          }
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(command: DeleteManyPriceSetCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.priceSet.deleteMany({
        where: this.#priceSetWhereInputBuilder.build({ ids: command.ids }),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: PriceSetFindQuery): Promise<PriceSet[]> {
    let priceSets: PrismaPriceSet[];

    try {
      priceSets = await this.#prismaClient.priceSet.findMany({
        where: this.#priceSetWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return priceSets.map((priceSet: PrismaPriceSet): PriceSet =>
      this.#toPriceSet(priceSet),
    );
  }

  public async findOne(query: PriceSetFindQuery): Promise<PriceSet | null> {
    const [priceSet]: PriceSet[] = await this.findMany(query);

    return priceSet ?? null;
  }

  public async update(command: UpdatePriceSetCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transactionClient): Promise<void> => {
          await transactionClient.priceSet.update({
            data: { updated_at: new Date() },
            where: { id: command.id },
          });

          await transactionClient.price.deleteMany({
            where: { price_set_id: command.id },
          });

          if (command.prices.length > 0) {
            await transactionClient.price.createMany({
              data: command.prices.map(
                (price: CreatePriceCommand): Prisma.PriceCreateManyInput =>
                  this.#toPriceCreateManyInput(price),
              ),
            });
          }
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new PriceSetPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return new CurrencyNotFoundError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new PriceSetNotFoundError(error);
      }
    }

    return error;
  }

  #toPriceCreateManyInput(
    price: CreatePriceCommand,
  ): Prisma.PriceCreateManyInput {
    return {
      currency_code: price.currencyCode,
      decimals: price.decimals,
      id: price.id,
      price_set_id: price.priceSetId,
      value: price.value,
    };
  }

  #toPriceSet(priceSet: PrismaPriceSet): PriceSet {
    return {
      createdAt: priceSet.created_at,
      id: priceSet.id,
      updatedAt: priceSet.updated_at,
    };
  }
}

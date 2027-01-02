import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import { CurrencyNotFoundError } from '../../../../currencies/application/models/CurrencyNotFoundError.js';
import {
  type PriceRegion as PrismaPriceRegion,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyPriceRegionCommand } from '../../../application/models/CreateManyPriceRegionCommand.js';
import { type CreatePriceRegionCommand } from '../../../application/models/CreatePriceRegionCommand.js';
import { type CreatePriceRegionCountryCommand } from '../../../application/models/CreatePriceRegionCountryCommand.js';
import { type DeleteManyPriceRegionCommand } from '../../../application/models/DeleteManyPriceRegionCommand.js';
import { PriceRegionCountryAlreadyUsedError } from '../../../application/models/PriceRegionCountryAlreadyUsedError.js';
import { type PriceRegionFindQuery } from '../../../application/models/PriceRegionFindQuery.js';
import { PriceRegionNotFoundError } from '../../../application/models/PriceRegionNotFoundError.js';
import { PriceRegionPersistenceUnavailableError } from '../../../application/models/PriceRegionPersistenceUnavailableError.js';
import { type UpdatePriceRegionCommand } from '../../../application/models/UpdatePriceRegionCommand.js';
import { type PriceRegionPersistenceOutputPort } from '../../../application/ports/PriceRegionPersistenceOutputPort.js';
import { type PriceRegion } from '../../../domain/models/PriceRegion.js';
import { PriceRegionWhereInputFromFindFiltersBuilder } from '../builders/PriceRegionWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const STORE_FOREIGN_KEY_CONSTRAINT: string = 'PriceRegion_store_id_fkey';
const UNIQUE_ERROR_CODE: string = 'P2002';

interface DriverAdapterForeignKeyError {
  cause?: { constraint?: { index?: unknown } };
}

@injectable()
export class PriceRegionPersistencePrismaAdapter implements PriceRegionPersistenceOutputPort {
  readonly #priceRegionWhereInputBuilder: PriceRegionWhereInputFromFindFiltersBuilder =
    new PriceRegionWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyPriceRegionCommand,
  ): Promise<void> {
    if (command.priceRegions.length === 0) {
      return;
    }

    const countryRows: Prisma.PriceRegionCountryCreateManyInput[] =
      command.priceRegions.flatMap(
        (
          priceRegion: CreatePriceRegionCommand,
        ): Prisma.PriceRegionCountryCreateManyInput[] =>
          this.#toCountryRows(priceRegion.storeId, priceRegion.countries),
      );

    try {
      await this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await transactionClient.priceRegion.createMany({
            data: command.priceRegions.map(
              (
                priceRegion: CreatePriceRegionCommand,
              ): Prisma.PriceRegionCreateManyInput => ({
                currency_code: priceRegion.currencyCode,
                id: priceRegion.id,
                name: priceRegion.name,
                prices_include_tax: priceRegion.pricesIncludeTax,
                store_id: priceRegion.storeId,
              }),
            ),
          });

          await this.#createCountryRows(transactionClient, countryRows);
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyPriceRegionCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.priceRegion.deleteMany({
        where: this.#priceRegionWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: PriceRegionFindQuery): Promise<PriceRegion[]> {
    let priceRegions: PrismaPriceRegion[];

    try {
      priceRegions = await this.#prismaClient.priceRegion.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#priceRegionWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return priceRegions.map((priceRegion: PrismaPriceRegion): PriceRegion =>
      this.#toPriceRegion(priceRegion),
    );
  }

  public async findOne(
    query: PriceRegionFindQuery,
  ): Promise<PriceRegion | null> {
    const [priceRegion]: PriceRegion[] = await this.findMany(query);

    return priceRegion ?? null;
  }

  public async update(command: UpdatePriceRegionCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await transactionClient.priceRegion.update({
            data: {
              ...(command.currencyCode === undefined
                ? {}
                : { currency_code: command.currencyCode }),
              ...(command.name === undefined ? {} : { name: command.name }),
              ...(command.pricesIncludeTax === undefined
                ? {}
                : { prices_include_tax: command.pricesIncludeTax }),
              updated_at: new Date(),
            },
            where: {
              id: command.id,
              store_id: command.storeId,
            },
          });

          if (command.countries !== undefined) {
            await transactionClient.priceRegionCountry.deleteMany({
              where: { region_id: command.id },
            });

            await this.#createCountryRows(
              transactionClient,
              this.#toCountryRows(command.storeId, command.countries),
            );
          }
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  async #createCountryRows(
    transactionClient: Prisma.TransactionClient,
    countryRows: readonly Prisma.PriceRegionCountryCreateManyInput[],
  ): Promise<void> {
    if (countryRows.length === 0) {
      return;
    }

    await transactionClient.priceRegionCountry.createMany({
      data: this.#sortInLockOrder(countryRows),
    });
  }

  #isStoreForeignKeyError(
    error: Prisma.PrismaClientKnownRequestError,
  ): boolean {
    const driverAdapterError: DriverAdapterForeignKeyError | undefined = error
      .meta?.['driverAdapterError'] as DriverAdapterForeignKeyError | undefined;

    return (
      driverAdapterError?.cause?.constraint?.index ===
      STORE_FOREIGN_KEY_CONSTRAINT
    );
  }

  #sortInLockOrder(
    countryRows: readonly Prisma.PriceRegionCountryCreateManyInput[],
  ): Prisma.PriceRegionCountryCreateManyInput[] {
    return [...countryRows].sort(
      (
        first: Prisma.PriceRegionCountryCreateManyInput,
        second: Prisma.PriceRegionCountryCreateManyInput,
      ): number => first.country_code.localeCompare(second.country_code, 'en'),
    );
  }

  #toCountryRows(
    storeId: string,
    countries: readonly CreatePriceRegionCountryCommand[],
  ): Prisma.PriceRegionCountryCreateManyInput[] {
    return countries.map(
      (
        country: CreatePriceRegionCountryCommand,
      ): Prisma.PriceRegionCountryCreateManyInput => ({
        country_code: country.countryCode,
        id: country.id,
        region_id: country.regionId,
        store_id: storeId,
      }),
    );
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new PriceRegionPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return this.#isStoreForeignKeyError(error)
          ? new StoreNotFoundError(error)
          : new CurrencyNotFoundError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new PriceRegionNotFoundError(error);
      }

      if (error.code === UNIQUE_ERROR_CODE) {
        return new PriceRegionCountryAlreadyUsedError(error);
      }
    }

    return error;
  }

  #toPriceRegion(priceRegion: PrismaPriceRegion): PriceRegion {
    return {
      createdAt: priceRegion.created_at,
      currencyCode: priceRegion.currency_code,
      id: priceRegion.id,
      name: priceRegion.name,
      pricesIncludeTax: priceRegion.prices_include_tax,
      storeId: priceRegion.store_id,
      updatedAt: priceRegion.updated_at,
    };
  }
}

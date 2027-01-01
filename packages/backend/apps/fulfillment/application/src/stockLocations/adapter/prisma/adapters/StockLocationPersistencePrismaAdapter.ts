import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type StockLocation as PrismaStockLocation,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyStockLocationCommand } from '../../../application/models/CreateManyStockLocationCommand.js';
import { type CreateStockLocationCommand } from '../../../application/models/CreateStockLocationCommand.js';
import { type DeleteManyStockLocationCommand } from '../../../application/models/DeleteManyStockLocationCommand.js';
import { type StockLocationFindQuery } from '../../../application/models/StockLocationFindQuery.js';
import { StockLocationInUseError } from '../../../application/models/StockLocationInUseError.js';
import { StockLocationNotFoundError } from '../../../application/models/StockLocationNotFoundError.js';
import { StockLocationPersistenceUnavailableError } from '../../../application/models/StockLocationPersistenceUnavailableError.js';
import { type UpdateStockLocationCommand } from '../../../application/models/UpdateStockLocationCommand.js';
import { type StockLocationPersistenceOutputPort } from '../../../application/ports/StockLocationPersistenceOutputPort.js';
import { type StockLocation } from '../../../domain/models/StockLocation.js';
import { type StockLocationAddress } from '../../../domain/models/StockLocationAddress.js';
import { StockLocationWhereInputFromFindFiltersBuilder } from '../builders/StockLocationWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';

type StockLocationAddressColumns = Pick<
  PrismaStockLocation,
  | 'address_1'
  | 'address_2'
  | 'city'
  | 'company'
  | 'country_code'
  | 'phone'
  | 'postal_code'
  | 'province_code'
>;

@injectable()
export class StockLocationPersistencePrismaAdapter implements StockLocationPersistenceOutputPort {
  readonly #stockLocationWhereInputBuilder: StockLocationWhereInputFromFindFiltersBuilder =
    new StockLocationWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyStockLocationCommand,
  ): Promise<void> {
    if (command.stockLocations.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.stockLocation.createMany({
        data: command.stockLocations.map(
          (
            stockLocation: CreateStockLocationCommand,
          ): Prisma.StockLocationCreateManyInput => ({
            ...this.#toAddressColumns(stockLocation.address),
            id: stockLocation.id,
            name: stockLocation.name,
            store_id: stockLocation.storeId,
          }),
        ),
      });
    } catch (error: unknown) {
      if (this.#isForeignKeyError(error)) {
        throw new StoreNotFoundError(error);
      }

      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyStockLocationCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.stockLocation.deleteMany({
        where: {
          id: {
            in: [...command.ids],
          },
        },
      });
    } catch (error: unknown) {
      if (this.#isForeignKeyError(error)) {
        throw new StockLocationInUseError(error);
      }

      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(
    query: StockLocationFindQuery,
  ): Promise<StockLocation[]> {
    let stockLocations: PrismaStockLocation[];

    try {
      stockLocations = await this.#prismaClient.stockLocation.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#stockLocationWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return stockLocations.map(
      (stockLocation: PrismaStockLocation): StockLocation =>
        this.#toStockLocation(stockLocation),
    );
  }

  public async findOne(
    query: StockLocationFindQuery,
  ): Promise<StockLocation | null> {
    const [stockLocation]: StockLocation[] = await this.findMany(query);

    return stockLocation ?? null;
  }

  public async update(command: UpdateStockLocationCommand): Promise<void> {
    try {
      await this.#prismaClient.stockLocation.update({
        data: {
          ...(command.address === undefined
            ? {}
            : this.#toAddressColumns(command.address)),
          ...(command.name === undefined ? {} : { name: command.name }),
        },
        where: {
          id: command.id,
          store_id: command.storeId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #isForeignKeyError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    );
  }

  #toAddressColumns(
    address: StockLocationAddress,
  ): StockLocationAddressColumns {
    return {
      address_1: address.address1,
      address_2: address.address2,
      city: address.city,
      company: address.company,
      country_code: address.countryCode,
      phone: address.phone,
      postal_code: address.postalCode,
      province_code: address.provinceCode,
    };
  }

  #toStockLocation(stockLocation: PrismaStockLocation): StockLocation {
    return {
      address: {
        address1: stockLocation.address_1,
        address2: stockLocation.address_2,
        city: stockLocation.city,
        company: stockLocation.company,
        countryCode: stockLocation.country_code,
        phone: stockLocation.phone,
        postalCode: stockLocation.postal_code,
        provinceCode: stockLocation.province_code,
      },
      createdAt: stockLocation.created_at,
      id: stockLocation.id,
      name: stockLocation.name,
      storeId: stockLocation.store_id,
      updatedAt: stockLocation.updated_at,
    };
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new StockLocationPersistenceUnavailableError(error);
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === NOT_FOUND_ERROR_CODE
    ) {
      return new StockLocationNotFoundError(error);
    }

    return error;
  }
}

import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type FulfillmentSet as PrismaFulfillmentSet,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StockLocationNotFoundError } from '../../../../stockLocations/application/models/StockLocationNotFoundError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateFulfillmentSetCommand } from '../../../application/models/CreateFulfillmentSetCommand.js';
import { type CreateManyFulfillmentSetCommand } from '../../../application/models/CreateManyFulfillmentSetCommand.js';
import { type DeleteManyFulfillmentSetCommand } from '../../../application/models/DeleteManyFulfillmentSetCommand.js';
import { type FulfillmentSetFindQuery } from '../../../application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../../../application/models/FulfillmentSetNotFoundError.js';
import { FulfillmentSetPersistenceUnavailableError } from '../../../application/models/FulfillmentSetPersistenceUnavailableError.js';
import { type UpdateFulfillmentSetCommand } from '../../../application/models/UpdateFulfillmentSetCommand.js';
import { type FulfillmentSetPersistenceOutputPort } from '../../../application/ports/FulfillmentSetPersistenceOutputPort.js';
import { type FulfillmentSet } from '../../../domain/models/FulfillmentSet.js';
import { FulfillmentSetWhereInputFromFindFiltersBuilder } from '../builders/FulfillmentSetWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const STOCK_LOCATION_FOREIGN_KEY_CONSTRAINT: string =
  'FulfillmentSet_stock_location_id_store_id_fkey';

interface DriverAdapterForeignKeyError {
  cause?: { constraint?: { index?: unknown } };
}

@injectable()
export class FulfillmentSetPersistencePrismaAdapter implements FulfillmentSetPersistenceOutputPort {
  readonly #fulfillmentSetWhereInputBuilder: FulfillmentSetWhereInputFromFindFiltersBuilder =
    new FulfillmentSetWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyFulfillmentSetCommand,
  ): Promise<void> {
    if (command.fulfillmentSets.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.fulfillmentSet.createMany({
        data: command.fulfillmentSets.map(
          (
            fulfillmentSet: CreateFulfillmentSetCommand,
          ): Prisma.FulfillmentSetCreateManyInput => ({
            id: fulfillmentSet.id,
            name: fulfillmentSet.name,
            stock_location_id: fulfillmentSet.stockLocationId,
            store_id: fulfillmentSet.storeId,
          }),
        ),
      });
    } catch (error: unknown) {
      throw this.#toWriteError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyFulfillmentSetCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.fulfillmentSet.deleteMany({
        where: {
          id: {
            in: [...command.ids],
          },
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(
    query: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet[]> {
    let fulfillmentSets: PrismaFulfillmentSet[];

    try {
      fulfillmentSets = await this.#prismaClient.fulfillmentSet.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#fulfillmentSetWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return fulfillmentSets.map(
      (fulfillmentSet: PrismaFulfillmentSet): FulfillmentSet =>
        this.#toFulfillmentSet(fulfillmentSet),
    );
  }

  public async findOne(
    query: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet | null> {
    const [fulfillmentSet]: FulfillmentSet[] = await this.findMany(query);

    return fulfillmentSet ?? null;
  }

  public async update(command: UpdateFulfillmentSetCommand): Promise<void> {
    try {
      await this.#prismaClient.fulfillmentSet.update({
        data: {
          ...(command.name === undefined ? {} : { name: command.name }),
          ...(command.stockLocationId === undefined
            ? {}
            : { stock_location_id: command.stockLocationId }),
        },
        where: {
          id: command.id,
          store_id: command.storeId,
        },
      });
    } catch (error: unknown) {
      throw this.#toWriteError(error);
    }
  }

  #isStockLocationForeignKeyError(
    error: Prisma.PrismaClientKnownRequestError,
  ): boolean {
    const driverAdapterError: DriverAdapterForeignKeyError | undefined = error
      .meta?.['driverAdapterError'] as DriverAdapterForeignKeyError | undefined;

    return (
      driverAdapterError?.cause?.constraint?.index ===
      STOCK_LOCATION_FOREIGN_KEY_CONSTRAINT
    );
  }

  #toFulfillmentSet(fulfillmentSet: PrismaFulfillmentSet): FulfillmentSet {
    return {
      createdAt: fulfillmentSet.created_at,
      id: fulfillmentSet.id,
      name: fulfillmentSet.name,
      stockLocationId: fulfillmentSet.stock_location_id,
      storeId: fulfillmentSet.store_id,
      updatedAt: fulfillmentSet.updated_at,
    };
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new FulfillmentSetPersistenceUnavailableError(error);
    }

    return error;
  }

  #toWriteError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return this.#isStockLocationForeignKeyError(error)
          ? new StockLocationNotFoundError(error)
          : new StoreNotFoundError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new FulfillmentSetNotFoundError(error);
      }
    }

    return this.#toPersistenceError(error);
  }
}

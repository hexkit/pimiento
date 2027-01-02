import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { ServiceZoneNotFoundError } from '../../../../serviceZones/application/models/ServiceZoneNotFoundError.js';
import { ShippingProfileNotFoundError } from '../../../../shippingProfiles/application/models/ShippingProfileNotFoundError.js';
import { type PricedShippingOption } from '../../../application/models/PricedShippingOption.js';
import { type ShippingOptionFindQuery } from '../../../application/models/ShippingOptionFindQuery.js';
import { ShippingOptionNotFoundError } from '../../../application/models/ShippingOptionNotFoundError.js';
import { ShippingOptionPersistenceUnavailableError } from '../../../application/models/ShippingOptionPersistenceUnavailableError.js';
import { type UpdateShippingOptionCommand } from '../../../application/models/UpdateShippingOptionCommand.js';
import { type ShippingOptionPersistenceOutputPort } from '../../../application/ports/ShippingOptionPersistenceOutputPort.js';
import { type ShippingOption } from '../../../domain/models/ShippingOption.js';
import { ShippingOptionWhereInputFromFindFiltersBuilder } from '../builders/ShippingOptionWhereInputFromFindFiltersBuilder.js';
import { SHIPPING_OPTION_INCLUDE } from '../data/shippingOptionInclude.js';
import { type ShippingOptionWithStockLocation } from '../models/ShippingOptionWithStockLocation.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const SERVICE_ZONE_FOREIGN_KEY_CONSTRAINT: string =
  'ShippingOption_service_zone_id_fkey';

interface DriverAdapterForeignKeyError {
  cause?: { constraint?: { index?: unknown } };
}

@injectable()
export class ShippingOptionPersistencePrismaAdapter implements ShippingOptionPersistenceOutputPort {
  readonly #shippingOptionWhereInputBuilder: ShippingOptionWhereInputFromFindFiltersBuilder =
    new ShippingOptionWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    shippingOptions: readonly PricedShippingOption[],
  ): Promise<void> {
    if (shippingOptions.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.shippingOption.createMany({
        data: shippingOptions.map(
          (
            shippingOption: PricedShippingOption,
          ): Prisma.ShippingOptionCreateManyInput => ({
            id: shippingOption.id,
            name: shippingOption.name,
            price_set_id: shippingOption.priceSetId,
            service_zone_id: shippingOption.serviceZoneId,
            shipping_profile_id: shippingOption.shippingProfileId,
            store_id: shippingOption.storeId,
          }),
        ),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(ids: readonly string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.shippingOption.deleteMany({
        where: this.#shippingOptionWhereInputBuilder.build({ ids }),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(
    query: ShippingOptionFindQuery,
  ): Promise<ShippingOption[]> {
    let shippingOptions: ShippingOptionWithStockLocation[];

    try {
      shippingOptions = await this.#prismaClient.shippingOption.findMany({
        ...buildPageArgs(query.pagination),
        include: SHIPPING_OPTION_INCLUDE,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#shippingOptionWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return shippingOptions.map(
      (shippingOption: ShippingOptionWithStockLocation): ShippingOption =>
        this.#toShippingOption(shippingOption),
    );
  }

  public async findOne(
    query: ShippingOptionFindQuery,
  ): Promise<ShippingOption | null> {
    const [shippingOption]: ShippingOption[] = await this.findMany(query);

    return shippingOption ?? null;
  }

  public async update(command: UpdateShippingOptionCommand): Promise<void> {
    try {
      await this.#prismaClient.shippingOption.update({
        data: {
          ...(command.name === undefined ? {} : { name: command.name }),
          ...(command.serviceZoneId === undefined
            ? {}
            : { service_zone_id: command.serviceZoneId }),
          updated_at: new Date(),
        },
        where: {
          id: command.id,
          shipping_profile_id: command.shippingProfileId,
          store_id: command.storeId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #isServiceZoneForeignKeyError(
    error: Prisma.PrismaClientKnownRequestError,
  ): boolean {
    const driverAdapterError: DriverAdapterForeignKeyError | undefined = error
      .meta?.['driverAdapterError'] as DriverAdapterForeignKeyError | undefined;

    return (
      driverAdapterError?.cause?.constraint?.index ===
      SERVICE_ZONE_FOREIGN_KEY_CONSTRAINT
    );
  }

  #toShippingOption(
    shippingOption: ShippingOptionWithStockLocation,
  ): ShippingOption {
    return {
      createdAt: shippingOption.created_at,
      id: shippingOption.id,
      name: shippingOption.name,
      priceSetId: shippingOption.price_set_id,
      serviceZoneId: shippingOption.service_zone_id,
      shippingProfileId: shippingOption.shipping_profile_id,
      stockLocationId:
        shippingOption.serviceZone.fulfillmentSet.stock_location_id,
      storeId: shippingOption.store_id,
      updatedAt: shippingOption.updated_at,
    };
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ShippingOptionPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return this.#isServiceZoneForeignKeyError(error)
          ? new ServiceZoneNotFoundError(error)
          : new ShippingProfileNotFoundError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new ShippingOptionNotFoundError(error);
      }
    }

    return error;
  }
}

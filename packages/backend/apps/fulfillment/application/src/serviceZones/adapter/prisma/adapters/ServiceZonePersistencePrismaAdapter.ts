import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import { FulfillmentSetNotFoundError } from '../../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import {
  Prisma,
  type PrismaClient,
  type ServiceZone as PrismaServiceZone,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type CreateGeoZoneCommand } from '../../../application/models/CreateGeoZoneCommand.js';
import { type CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../../../application/models/CreateServiceZoneCommand.js';
import { type DeleteManyServiceZoneCommand } from '../../../application/models/DeleteManyServiceZoneCommand.js';
import { type ServiceZoneFindQuery } from '../../../application/models/ServiceZoneFindQuery.js';
import { ServiceZonePersistenceUnavailableError } from '../../../application/models/ServiceZonePersistenceUnavailableError.js';
import { type ServiceZonePersistenceOutputPort } from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { type ServiceZone } from '../../../domain/models/ServiceZone.js';
import { ServiceZoneWhereInputFromFindFiltersBuilder } from '../builders/ServiceZoneWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';

@injectable()
export class ServiceZonePersistencePrismaAdapter implements ServiceZonePersistenceOutputPort {
  readonly #serviceZoneWhereInputBuilder: ServiceZoneWhereInputFromFindFiltersBuilder =
    new ServiceZoneWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyServiceZoneCommand,
  ): Promise<void> {
    const serviceZones: Prisma.ServiceZoneCreateManyInput[] =
      this.#toServiceZoneCreateManyInputs(command.serviceZones);
    const geoZones: Prisma.GeoZoneCreateManyInput[] =
      this.#toGeoZoneCreateManyInputs(command.serviceZones);

    try {
      await this.#prismaClient.$transaction(
        async (transactionClient): Promise<void> => {
          if (serviceZones.length > 0) {
            await transactionClient.serviceZone.createMany({
              data: serviceZones,
            });
          }

          if (geoZones.length > 0) {
            await transactionClient.geoZone.createMany({
              data: geoZones,
            });
          }
        },
      );
    } catch (error: unknown) {
      if (this.#isForeignKeyError(error)) {
        throw new FulfillmentSetNotFoundError(error);
      }

      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyServiceZoneCommand,
  ): Promise<void> {
    const ids: string[] = [...command.ids];

    try {
      await this.#prismaClient.$transaction(
        async (transactionClient): Promise<void> => {
          if (ids.length > 0) {
            await transactionClient.geoZone.deleteMany({
              where: {
                service_zone_id: {
                  in: ids,
                },
              },
            });

            await transactionClient.serviceZone.deleteMany({
              where: {
                id: {
                  in: ids,
                },
              },
            });
          }
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: ServiceZoneFindQuery): Promise<ServiceZone[]> {
    let serviceZones: PrismaServiceZone[];

    try {
      serviceZones = await this.#prismaClient.serviceZone.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#serviceZoneWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return serviceZones.map((serviceZone: PrismaServiceZone): ServiceZone =>
      this.#toServiceZone(serviceZone),
    );
  }

  public async findOne(
    query: ServiceZoneFindQuery,
  ): Promise<ServiceZone | null> {
    const [serviceZone]: ServiceZone[] = await this.findMany(query);

    return serviceZone ?? null;
  }

  #isForeignKeyError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    );
  }

  #toGeoZoneCreateManyInput(
    serviceZone: CreateServiceZoneCommand,
    geoZone: CreateGeoZoneCommand,
  ): Prisma.GeoZoneCreateManyInput {
    switch (geoZone.type) {
      case GeoZoneType.country:
        return {
          country_code: geoZone.country_code,
          id: geoZone.id,
          service_zone_id: serviceZone.id,
          type: 'country',
        };
      case GeoZoneType.province:
        return {
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: geoZone.province_code,
          service_zone_id: serviceZone.id,
          type: 'province',
        };
      case GeoZoneType.city:
        return {
          city: geoZone.city,
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: geoZone.province_code,
          service_zone_id: serviceZone.id,
          type: 'city',
        };
      case GeoZoneType.zip:
        return {
          city: geoZone.city,
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: geoZone.province_code,
          service_zone_id: serviceZone.id,
          type: 'zip',
          zip: geoZone.zip,
        };
    }
  }

  #toGeoZoneCreateManyInputs(
    serviceZones: readonly CreateServiceZoneCommand[],
  ): Prisma.GeoZoneCreateManyInput[] {
    return serviceZones.flatMap(
      (
        serviceZone: CreateServiceZoneCommand,
      ): Prisma.GeoZoneCreateManyInput[] =>
        serviceZone.geoZones.map(
          (geoZone: CreateGeoZoneCommand): Prisma.GeoZoneCreateManyInput =>
            this.#toGeoZoneCreateManyInput(serviceZone, geoZone),
        ),
    );
  }

  #toServiceZoneCreateManyInputs(
    serviceZones: readonly CreateServiceZoneCommand[],
  ): Prisma.ServiceZoneCreateManyInput[] {
    return serviceZones.map(
      (
        serviceZone: CreateServiceZoneCommand,
      ): Prisma.ServiceZoneCreateManyInput => ({
        fulfillment_set_id: serviceZone.fulfillmentSetId,
        id: serviceZone.id,
        name: serviceZone.name,
      }),
    );
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ServiceZonePersistenceUnavailableError(error);
    }

    return error;
  }

  #toServiceZone(serviceZone: PrismaServiceZone): ServiceZone {
    return {
      fulfillmentSetId: serviceZone.fulfillment_set_id,
      id: serviceZone.id,
      name: serviceZone.name,
    };
  }
}

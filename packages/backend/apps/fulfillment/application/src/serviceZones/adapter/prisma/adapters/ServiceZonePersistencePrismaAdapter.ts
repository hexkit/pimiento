import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import { FulfillmentSetNotFoundError } from '../../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import {
  Prisma,
  type PrismaClient,
  type ServiceZone as PrismaServiceZone,
} from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type CreateGeoZoneCommand } from '../../../application/models/CreateGeoZoneCommand.js';
import { type CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../../../application/models/CreateServiceZoneCommand.js';
import { type DeleteManyServiceZoneCommand } from '../../../application/models/DeleteManyServiceZoneCommand.js';
import { type ServiceZoneFindQuery } from '../../../application/models/ServiceZoneFindQuery.js';
import { ServiceZonePersistenceUnavailableError } from '../../../application/models/ServiceZonePersistenceUnavailableError.js';
import { type ServiceZoneSearchCriteria } from '../../../application/models/ServiceZoneSearchCriteria.js';
import { type ServiceZonePersistenceOutputPort } from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
import { type GeoZoneInclusionFilter } from '../../../domain/models/GeoZoneInclusionFilter.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { type ServiceZone } from '../../../domain/models/ServiceZone.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';

@injectable()
export class ServiceZonePersistencePrismaAdapter implements ServiceZonePersistenceOutputPort {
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
    const where: Prisma.ServiceZoneWhereInput =
      this.#toServiceZoneWhereInput(query);
    let serviceZones: PrismaServiceZone[];

    try {
      serviceZones = await this.#prismaClient.serviceZone.findMany({
        where,
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return serviceZones.map((serviceZone: PrismaServiceZone): ServiceZone =>
      this.#toServiceZone(serviceZone),
    );
  }

  public async search(
    criteria: ServiceZoneSearchCriteria,
  ): Promise<ServiceZone[]> {
    let serviceZones: PrismaServiceZone[];

    try {
      serviceZones = await this.#prismaClient.serviceZone.findMany({
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: criteria.offset,
        take: criteria.limit,
        where: {
          ...this.#buildNameWhere(criteria.nameLike),
          ...(criteria.ids === undefined
            ? {}
            : { id: { in: [...criteria.ids] } }),
          fulfillment_set_id: criteria.fulfillmentSetId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return serviceZones.map((serviceZone: PrismaServiceZone): ServiceZone =>
      this.#toServiceZone(serviceZone),
    );
  }

  #isForeignKeyError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    );
  }

  #buildNameWhere(nameLike: string | undefined): Prisma.ServiceZoneWhereInput {
    return nameLike === undefined
      ? {}
      : {
          name: {
            contains: escapeLikePattern(nameLike),
            mode: 'insensitive',
          },
        };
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

  #toIncludedGeoZoneWhereInputs(
    filter: GeoZoneInclusionFilter,
  ): Prisma.GeoZoneWhereInput[] {
    const countryGeoZone: Prisma.GeoZoneWhereInput = {
      country_code: filter.country_code,
      type: 'country',
    };

    switch (filter.type) {
      case GeoZoneType.country:
        return [countryGeoZone];
      case GeoZoneType.province:
        return [
          countryGeoZone,
          {
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'province',
          },
        ];
      case GeoZoneType.city:
        return [
          countryGeoZone,
          {
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'province',
          },
          {
            city: filter.city,
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'city',
          },
        ];
      case GeoZoneType.zip:
        return [
          countryGeoZone,
          {
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'province',
          },
          {
            city: filter.city,
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'city',
          },
          {
            city: filter.city,
            country_code: filter.country_code,
            province_code: filter.province_code,
            type: 'zip',
            zip: filter.zip,
          },
        ];
    }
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

  #toServiceZoneWhereInput(
    query: ServiceZoneFindQuery,
  ): Prisma.ServiceZoneWhereInput {
    const where: Prisma.ServiceZoneWhereInput = {};

    if (query.ids !== undefined) {
      where.id = {
        in: [...query.ids],
      };
    }

    if (query.fulfillmentSetIds !== undefined) {
      where.fulfillment_set_id = {
        in: [...query.fulfillmentSetIds],
      };
    }

    if (query.includeGeoZones !== undefined) {
      where.geoZones = {
        some: {
          OR: this.#toIncludedGeoZoneWhereInputs(query.includeGeoZones),
        },
      };
    }

    return where;
  }
}

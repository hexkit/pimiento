import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type GeoZone as PrismaGeoZone,
  Prisma,
  type PrismaClient,
  type ServiceZone as PrismaServiceZone,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type AddGeoZoneCommand } from '../../../application/models/AddGeoZoneCommand.js';
import { type AddGeoZonesCommand } from '../../../application/models/AddGeoZonesCommand.js';
import { type DeleteGeoZoneCommand } from '../../../application/models/DeleteGeoZoneCommand.js';
import { type GeoZoneFindQuery } from '../../../application/models/GeoZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../../../application/models/ServiceZoneNotFoundError.js';
import { ServiceZonePersistenceUnavailableError } from '../../../application/models/ServiceZonePersistenceUnavailableError.js';
import { type GeoZonePersistenceOutputPort } from '../../../application/ports/GeoZonePersistenceOutputPort.js';
import { type GeoZone } from '../../../domain/models/GeoZone.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { type ServiceZone } from '../../../domain/models/ServiceZone.js';
import { GeoZoneWhereInputFromFindFiltersBuilder } from '../builders/GeoZoneWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';

type PrismaGeoZoneWithServiceZone = PrismaGeoZone & {
  serviceZone: PrismaServiceZone;
};

@injectable()
export class GeoZonePersistencePrismaAdapter implements GeoZonePersistenceOutputPort {
  readonly #geoZoneWhereInputBuilder: GeoZoneWhereInputFromFindFiltersBuilder =
    new GeoZoneWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: AddGeoZonesCommand): Promise<void> {
    try {
      await this.#prismaClient.geoZone.createMany({
        data: command.geoZones.map(
          (geoZone: AddGeoZoneCommand): Prisma.GeoZoneCreateManyInput =>
            this.#toGeoZoneCreateManyInput(command.serviceZoneId, geoZone),
        ),
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === FOREIGN_KEY_ERROR_CODE
      ) {
        throw new ServiceZoneNotFoundError(error);
      }

      throw this.#toPersistenceError(error);
    }
  }

  public async delete(command: DeleteGeoZoneCommand): Promise<void> {
    try {
      await this.#prismaClient.geoZone.deleteMany({
        where: {
          id: command.id,
          service_zone_id: command.serviceZoneId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: GeoZoneFindQuery): Promise<GeoZone[]> {
    let geoZones: PrismaGeoZoneWithServiceZone[];

    try {
      geoZones = await this.#prismaClient.geoZone.findMany({
        include: {
          serviceZone: true,
        },
        ...buildPageArgs(query.pagination),
        orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
        where: this.#geoZoneWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return geoZones.map((geoZone: PrismaGeoZoneWithServiceZone): GeoZone =>
      this.#toGeoZone(geoZone),
    );
  }

  public async findOne(query: GeoZoneFindQuery): Promise<GeoZone | null> {
    const [geoZone]: GeoZone[] = await this.findMany(query);

    return geoZone ?? null;
  }

  #requireColumn(value: string | null, column: string): string {
    if (value === null) {
      throw new Error(`Geo zone column ${column} is unexpectedly null`);
    }

    return value;
  }

  #toGeoZone(geoZone: PrismaGeoZoneWithServiceZone): GeoZone {
    const serviceZone: ServiceZone = {
      fulfillmentSetId: geoZone.serviceZone.fulfillment_set_id,
      id: geoZone.serviceZone.id,
      name: geoZone.serviceZone.name,
    };

    switch (geoZone.type) {
      case 'country':
        return {
          country_code: geoZone.country_code,
          id: geoZone.id,
          serviceZone,
          type: GeoZoneType.country,
        };
      case 'province':
        return {
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: this.#requireColumn(
            geoZone.province_code,
            'province_code',
          ),
          serviceZone,
          type: GeoZoneType.province,
        };
      case 'city':
        return {
          city: this.#requireColumn(geoZone.city, 'city'),
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: this.#requireColumn(
            geoZone.province_code,
            'province_code',
          ),
          serviceZone,
          type: GeoZoneType.city,
        };
      case 'zip':
        return {
          city: this.#requireColumn(geoZone.city, 'city'),
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: this.#requireColumn(
            geoZone.province_code,
            'province_code',
          ),
          serviceZone,
          type: GeoZoneType.zip,
          zip: this.#requireColumn(geoZone.zip, 'zip'),
        };
    }
  }

  #toGeoZoneCreateManyInput(
    serviceZoneId: string,
    geoZone: AddGeoZoneCommand,
  ): Prisma.GeoZoneCreateManyInput {
    switch (geoZone.type) {
      case GeoZoneType.country:
        return {
          country_code: geoZone.country_code,
          id: geoZone.id,
          service_zone_id: serviceZoneId,
          type: 'country',
        };
      case GeoZoneType.province:
        return {
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: geoZone.province_code,
          service_zone_id: serviceZoneId,
          type: 'province',
        };
      case GeoZoneType.city:
        return {
          city: geoZone.city,
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: geoZone.province_code,
          service_zone_id: serviceZoneId,
          type: 'city',
        };
      case GeoZoneType.zip:
        return {
          city: geoZone.city,
          country_code: geoZone.country_code,
          id: geoZone.id,
          province_code: geoZone.province_code,
          service_zone_id: serviceZoneId,
          type: 'zip',
          zip: geoZone.zip,
        };
    }
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ServiceZonePersistenceUnavailableError(error);
    }

    return error;
  }
}

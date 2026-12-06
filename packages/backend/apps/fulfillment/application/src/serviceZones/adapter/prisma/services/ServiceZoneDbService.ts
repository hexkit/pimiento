import 'reflect-metadata';

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { type CreateGeoZoneCommand } from '../../../application/models/CreateGeoZoneCommand.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../../../application/models/CreateServiceZoneCommand.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';

@CommandHandler({
  command: CreateManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class ServiceZoneDbService implements CqrsCommandHandler<CreateManyServiceZoneCommand> {
  constructor(
    @injectPrismaClient
    private readonly prismaClient: PrismaClient,
  ) {}

  public async handle(command: CreateManyServiceZoneCommand): Promise<void> {
    const serviceZones: Prisma.ServiceZoneCreateManyInput[] =
      this.#toServiceZoneCreateManyInputs(command.serviceZones);
    const geoZones: Prisma.GeoZoneCreateManyInput[] =
      this.#toGeoZoneCreateManyInputs(command.serviceZones);

    await this.prismaClient.$transaction(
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
        id: serviceZone.id,
        name: serviceZone.name,
      }),
    );
  }
}

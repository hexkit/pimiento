import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type CityGeoZone } from '../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../domain/models/CountryGeoZone.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../domain/models/ZipGeoZone.js';
import { type CityGeoZoneToCreate } from '../models/CityGeoZoneToCreate.js';
import { type CountryGeoZoneToCreate } from '../models/CountryGeoZoneToCreate.js';
import { type CreateGeoZoneCommand } from '../models/CreateGeoZoneCommand.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../models/CreateServiceZoneCommand.js';
import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';
import { type ProvinceGeoCodeToCreate } from '../models/ProvinceGeoCodeToCreate.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { type ServiceZoneToCreate } from '../models/ServiceZoneToCreate.js';
import { type ZipGeoZoneToCreate } from '../models/ZipGeoZoneToCreate.js';

@injectable()
export class ServiceZoneManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
  }

  public async createMany(
    serviceZones: readonly ServiceZoneToCreate[],
  ): Promise<ServiceZone[]> {
    const command: CreateManyServiceZoneCommand =
      this.#toCreateManyServiceZoneCommand(serviceZones);

    await this.#commandBus.send(command);

    return this.#queryBus.send<ServiceZone[]>(
      new ServiceZoneFindQuery({
        ids: command.serviceZones.map(
          (serviceZone: CreateServiceZoneCommand): string => serviceZone.id,
        ),
      }),
    );
  }

  public async deleteMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new DeleteManyServiceZoneCommand(ids));
  }

  public async find(
    properties: Partial<ServiceZoneFindQuery>,
  ): Promise<ServiceZone[]> {
    return this.#queryBus.send<ServiceZone[]>(
      new ServiceZoneFindQuery(properties),
    );
  }

  #toCityGeoZone(
    serviceZone: ServiceZone,
    id: string,
    city: CityGeoZoneToCreate,
  ): CityGeoZone {
    return {
      city: city.city,
      country_code: city.country_code,
      id,
      province_code: city.province_code,
      serviceZone,
      type: GeoZoneType.city,
    };
  }

  #toCountryGeoZone(
    serviceZone: ServiceZone,
    id: string,
    country: CountryGeoZoneToCreate,
  ): CountryGeoZone {
    return {
      country_code: country.country_code,
      id,
      serviceZone,
      type: GeoZoneType.country,
    };
  }

  #toCreateGeoZoneCommand(
    serviceZone: ServiceZone,
    geoZone: GeoZoneToCreate,
  ): CreateGeoZoneCommand {
    const id: string = this.#uuidV4Generator.generate();

    switch (geoZone.type) {
      case GeoZoneType.country:
        return this.#toCountryGeoZone(serviceZone, id, geoZone);
      case GeoZoneType.province:
        return this.#toProvinceGeoCode(serviceZone, id, geoZone);
      case GeoZoneType.city:
        return this.#toCityGeoZone(serviceZone, id, geoZone);
      case GeoZoneType.zip:
        return this.#toZipGeoZone(serviceZone, id, geoZone);
    }
  }

  #toCreateManyServiceZoneCommand(
    serviceZones: readonly ServiceZoneToCreate[],
  ): CreateManyServiceZoneCommand {
    return new CreateManyServiceZoneCommand(
      serviceZones.map(
        (serviceZone: ServiceZoneToCreate): CreateServiceZoneCommand =>
          this.#toCreateServiceZoneCommand(serviceZone),
      ),
    );
  }

  #toCreateServiceZoneCommand(
    serviceZone: ServiceZoneToCreate,
  ): CreateServiceZoneCommand {
    const serviceZoneModel: ServiceZone = {
      fulfillmentSetId: serviceZone.fulfillmentSetId,
      id: this.#uuidV4Generator.generate(),
      name: serviceZone.name,
    };

    return {
      fulfillmentSetId: serviceZoneModel.fulfillmentSetId,
      geoZones: serviceZone.geoZones.map(
        (geoZone: GeoZoneToCreate): CreateGeoZoneCommand =>
          this.#toCreateGeoZoneCommand(serviceZoneModel, geoZone),
      ),
      id: serviceZoneModel.id,
      name: serviceZoneModel.name,
    };
  }

  #toProvinceGeoCode(
    serviceZone: ServiceZone,
    id: string,
    province: ProvinceGeoCodeToCreate,
  ): ProvinceGeoCode {
    return {
      country_code: province.country_code,
      id,
      province_code: province.province_code,
      serviceZone,
      type: GeoZoneType.province,
    };
  }

  #toZipGeoZone(
    serviceZone: ServiceZone,
    id: string,
    zip: ZipGeoZoneToCreate,
  ): ZipGeoZone {
    return {
      city: zip.city,
      country_code: zip.country_code,
      id,
      province_code: zip.province_code,
      serviceZone,
      type: GeoZoneType.zip,
      zip: zip.zip,
    };
  }
}

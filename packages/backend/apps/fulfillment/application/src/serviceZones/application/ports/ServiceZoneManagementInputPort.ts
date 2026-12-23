import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { FulfillmentSetFindQuery } from '../../../fulfillmentSets/application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { type FulfillmentSet } from '../../../fulfillmentSets/domain/models/FulfillmentSet.js';
import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type CityGeoZone } from '../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../domain/models/CountryGeoZone.js';
import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../domain/models/ProvinceGeoCode.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { type ZipGeoZone } from '../../domain/models/ZipGeoZone.js';
import { type AddGeoZoneCommand } from '../models/AddGeoZoneCommand.js';
import { AddGeoZonesCommand } from '../models/AddGeoZonesCommand.js';
import { type CityGeoZoneToCreate } from '../models/CityGeoZoneToCreate.js';
import { type CountryGeoZoneToCreate } from '../models/CountryGeoZoneToCreate.js';
import { type CreateGeoZoneCommand } from '../models/CreateGeoZoneCommand.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../models/CreateServiceZoneCommand.js';
import { DeleteGeoZoneCommand } from '../models/DeleteGeoZoneCommand.js';
import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { type GeoZonesToAdd } from '../models/GeoZonesToAdd.js';
import { type GeoZonesToFind } from '../models/GeoZonesToFind.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';
import { type ProvinceGeoCodeToCreate } from '../models/ProvinceGeoCodeToCreate.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../models/ServiceZoneNotFoundError.js';
import { type ServiceZonesToCreate } from '../models/ServiceZonesToCreate.js';
import { type ServiceZonesToFind } from '../models/ServiceZonesToFind.js';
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

  public async addGeoZones(geoZones: GeoZonesToAdd): Promise<GeoZone[]> {
    const command: AddGeoZonesCommand = new AddGeoZonesCommand({
      fulfillmentSetId: geoZones.fulfillmentSetId,
      geoZones: geoZones.geoZones.map(
        (geoZone: GeoZoneToCreate): AddGeoZoneCommand => ({
          ...geoZone,
          id: this.#uuidV4Generator.generate(),
        }),
      ),
      serviceZoneId: geoZones.serviceZoneId,
      storeId: geoZones.storeId,
    });

    await this.#commandBus.send(command);

    if (command.geoZones.length === 0) {
      return [];
    }

    const addedGeoZones: GeoZone[] = await this.#queryBus.send<GeoZone[]>(
      new GeoZoneFindQuery({
        filters: {
          ids: command.geoZones.map(
            (geoZone: AddGeoZoneCommand): string => geoZone.id,
          ),
        },
      }),
    );

    return this.#orderLike(command.geoZones, addedGeoZones);
  }

  public async createMany(
    serviceZones: ServiceZonesToCreate,
  ): Promise<ServiceZone[]> {
    const command: CreateManyServiceZoneCommand =
      this.#toCreateManyServiceZoneCommand(serviceZones);

    await this.#commandBus.send(command);

    return this.#queryBus.send<ServiceZone[]>(
      new ServiceZoneFindQuery({
        filters: {
          ids: command.serviceZones.map(
            (serviceZone: CreateServiceZoneCommand): string => serviceZone.id,
          ),
        },
      }),
    );
  }

  public async deleteGeoZone(properties: DeleteGeoZoneCommand): Promise<void> {
    await this.#commandBus.send(new DeleteGeoZoneCommand(properties));
  }

  public async deleteMany(
    properties: DeleteManyServiceZoneCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyServiceZoneCommand(properties));
  }

  public async find(properties: ServiceZoneFindQuery): Promise<ServiceZone[]> {
    return this.#queryBus.send<ServiceZone[]>(
      new ServiceZoneFindQuery(properties),
    );
  }

  public async findGeoZones(geoZones: GeoZonesToFind): Promise<GeoZone[]> {
    await this.#assertFulfillmentSetOfStore(
      geoZones.storeId,
      geoZones.fulfillmentSetId,
    );
    await this.#assertServiceZoneOfFulfillmentSet(
      geoZones.fulfillmentSetId,
      geoZones.serviceZoneId,
    );

    return this.#queryBus.send<GeoZone[]>(
      new GeoZoneFindQuery({
        filters: {
          serviceZoneIds: [geoZones.serviceZoneId],
        },
        pagination: geoZones.pagination,
      }),
    );
  }

  public async findInFulfillmentSet(
    serviceZones: ServiceZonesToFind,
  ): Promise<ServiceZone[]> {
    await this.#assertFulfillmentSetOfStore(
      serviceZones.storeId,
      serviceZones.fulfillmentSetId,
    );

    return this.find({
      filters: {
        ...serviceZones.filters,
        fulfillmentSetIds: [serviceZones.fulfillmentSetId],
      },
      pagination: serviceZones.pagination,
    });
  }

  async #assertFulfillmentSetOfStore(
    storeId: string,
    fulfillmentSetId: string,
  ): Promise<void> {
    const fulfillmentSets: FulfillmentSet[] = await this.#queryBus.send<
      FulfillmentSet[]
    >(
      new FulfillmentSetFindQuery({
        filters: {
          ids: [fulfillmentSetId],
          storeIds: [storeId],
        },
      }),
    );

    if (fulfillmentSets.length === 0) {
      throw new FulfillmentSetNotFoundError();
    }
  }

  async #assertServiceZoneOfFulfillmentSet(
    fulfillmentSetId: string,
    serviceZoneId: string,
  ): Promise<void> {
    const serviceZones: ServiceZone[] = await this.#queryBus.send<
      ServiceZone[]
    >(
      new ServiceZoneFindQuery({
        filters: {
          fulfillmentSetIds: [fulfillmentSetId],
          ids: [serviceZoneId],
        },
      }),
    );

    if (serviceZones.length === 0) {
      throw new ServiceZoneNotFoundError();
    }
  }

  #orderLike(
    requestedGeoZones: readonly AddGeoZoneCommand[],
    foundGeoZones: readonly GeoZone[],
  ): GeoZone[] {
    const foundGeoZoneById: Map<string, GeoZone> = new Map(
      foundGeoZones.map((geoZone: GeoZone): [string, GeoZone] => [
        geoZone.id,
        geoZone,
      ]),
    );

    return requestedGeoZones.flatMap(
      (geoZone: AddGeoZoneCommand): GeoZone[] => {
        const foundGeoZone: GeoZone | undefined = foundGeoZoneById.get(
          geoZone.id,
        );

        return foundGeoZone === undefined ? [] : [foundGeoZone];
      },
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
    serviceZones: ServiceZonesToCreate,
  ): CreateManyServiceZoneCommand {
    return new CreateManyServiceZoneCommand({
      serviceZones: serviceZones.serviceZones.map(
        (serviceZone: ServiceZoneToCreate): CreateServiceZoneCommand =>
          this.#toCreateServiceZoneCommand(serviceZone),
      ),
      storeId: serviceZones.storeId,
    });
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

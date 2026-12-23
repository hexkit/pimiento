import 'reflect-metadata';

import {
  InvalidArgumentGrpcError,
  RPC,
  Service,
  UseErrorFilter,
} from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type CityGeoZoneInclusionFilter,
  type CityGeoZoneToCreate,
  type CountryGeoZoneInclusionFilter,
  type CountryGeoZoneToCreate,
  ServiceZoneManagementInputPort,
  type GeoZone,
  type GeoZoneInclusionFilter,
  type GeoZoneToCreate,
  GeoZoneType,
  type ProvinceGeoCodeInclusionFilter,
  type ProvinceGeoCodeToCreate,
  type ServiceZone,
  type ServiceZoneFindQuery,
  type ServiceZoneToCreate,
  type ZipGeoZoneInclusionFilter,
  type ZipGeoZoneToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type AddGeoZonesRequest,
  type AddGeoZonesResponse,
  type CityGeoZone as CityGeoZoneMessage,
  type CityGeoZoneInclusionFilter as CityGeoZoneInclusionFilterMessage,
  type CountryGeoZone as CountryGeoZoneMessage,
  type CountryGeoZoneInclusionFilter as CountryGeoZoneInclusionFilterMessage,
  type CreateGeoZone,
  type CreateManyServiceZoneRequest,
  type CreateManyServiceZoneResponse,
  type CreateServiceZone,
  type DeleteGeoZoneRequest,
  type DeleteGeoZoneResponse,
  type DeleteManyServiceZoneRequest,
  type DeleteManyServiceZoneResponse,
  type FindManyServiceZoneResponse,
  type FindOneServiceZoneResponse,
  type GeoZoneInclusionFilter as GeoZoneInclusionFilterMessage,
  type ProvinceGeoCode as ProvinceGeoCodeMessage,
  type ProvinceGeoCodeInclusionFilter as ProvinceGeoCodeInclusionFilterMessage,
  type ServiceZone as ServiceZoneMessage,
  type ServiceZoneFindQuery as ServiceZoneFindQueryMessage,
  ServiceZoneServiceService,
  type ZipGeoZone as ZipGeoZoneMessage,
  type ZipGeoZoneInclusionFilter as ZipGeoZoneInclusionFilterMessage,
} from '@pimiento/backend-fulfillment-grpc';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../../../fulfillmentSets/adapter/grpc/filters/FulfillmentGrpcErrorFilter.js';
import { buildGeoZoneMessage } from '../calculations/buildGeoZoneMessage.js';

@Service(ServiceZoneServiceService)
@UseErrorFilter(FulfillmentGrpcErrorFilter)
export class ServiceZoneGrpcService {
  readonly #serviceZoneManagementInputPort: ServiceZoneManagementInputPort;

  constructor(
    @inject(ServiceZoneManagementInputPort)
    serviceZoneManagementInputPort: ServiceZoneManagementInputPort,
  ) {
    this.#serviceZoneManagementInputPort = serviceZoneManagementInputPort;
  }

  @RPC('addGeoZones')
  public async addGeoZones(call: {
    request: AddGeoZonesRequest;
  }): Promise<AddGeoZonesResponse> {
    const geoZones: GeoZone[] =
      await this.#serviceZoneManagementInputPort.addGeoZones({
        fulfillmentSetId: call.request.fulfillmentSetId,
        geoZones: call.request.geoZones.map(
          (geoZone: CreateGeoZone): GeoZoneToCreate =>
            this.#toGeoZoneToCreate(geoZone),
        ),
        serviceZoneId: call.request.serviceZoneId,
        storeId: call.request.storeId,
      });

    return {
      geoZones: geoZones.map(buildGeoZoneMessage),
    };
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyServiceZoneRequest;
  }): Promise<CreateManyServiceZoneResponse> {
    const serviceZones: ServiceZone[] =
      await this.#serviceZoneManagementInputPort.createMany({
        serviceZones: call.request.serviceZones.map(
          (serviceZone: CreateServiceZone): ServiceZoneToCreate =>
            this.#toServiceZoneToCreate(serviceZone),
        ),
        storeId: call.request.storeId,
      });

    return {
      serviceZones: serviceZones.map(
        (serviceZone: ServiceZone): ServiceZoneMessage =>
          this.#toServiceZoneMessage(serviceZone),
      ),
    };
  }

  @RPC('deleteGeoZone')
  public async deleteGeoZone(call: {
    request: DeleteGeoZoneRequest;
  }): Promise<DeleteGeoZoneResponse> {
    await this.#serviceZoneManagementInputPort.deleteGeoZone({
      fulfillmentSetId: call.request.fulfillmentSetId,
      id: call.request.id,
      serviceZoneId: call.request.serviceZoneId,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyServiceZoneRequest;
  }): Promise<DeleteManyServiceZoneResponse> {
    await this.#serviceZoneManagementInputPort.deleteMany({
      fulfillmentSetId: call.request.fulfillmentSetId,
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ServiceZoneFindQueryMessage;
  }): Promise<FindManyServiceZoneResponse> {
    const serviceZones: ServiceZone[] =
      await this.#serviceZoneManagementInputPort.findMany(
        this.#toServiceZoneFindQuery(call.request),
      );

    return {
      serviceZones: serviceZones.map(
        (serviceZone: ServiceZone): ServiceZoneMessage =>
          this.#toServiceZoneMessage(serviceZone),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ServiceZoneFindQueryMessage;
  }): Promise<FindOneServiceZoneResponse> {
    const serviceZone: ServiceZone | null =
      await this.#serviceZoneManagementInputPort.findOne(
        this.#toServiceZoneFindQuery(call.request),
      );

    if (serviceZone === null) {
      return {};
    }

    return {
      serviceZone: this.#toServiceZoneMessage(serviceZone),
    };
  }

  #toCityGeoZone(city: CityGeoZoneMessage): CityGeoZoneToCreate {
    return {
      city: city.city,
      country_code: city.countryCode,
      province_code: city.provinceCode,
      type: GeoZoneType.city,
    };
  }

  #toCityGeoZoneInclusionFilter(
    city: CityGeoZoneInclusionFilterMessage,
  ): CityGeoZoneInclusionFilter {
    return {
      city: city.city,
      country_code: city.countryCode,
      province_code: city.provinceCode,
      type: GeoZoneType.city,
    };
  }

  #toCountryGeoZone(country: CountryGeoZoneMessage): CountryGeoZoneToCreate {
    return {
      country_code: country.countryCode,
      type: GeoZoneType.country,
    };
  }

  #toCountryGeoZoneInclusionFilter(
    country: CountryGeoZoneInclusionFilterMessage,
  ): CountryGeoZoneInclusionFilter {
    return {
      country_code: country.countryCode,
      type: GeoZoneType.country,
    };
  }

  #toGeoZoneInclusionFilter(
    filter: GeoZoneInclusionFilterMessage,
  ): GeoZoneInclusionFilter {
    const inclusionFilter: GeoZoneInclusionFilterMessage['filter'] =
      filter.filter;

    if (inclusionFilter === undefined) {
      throw new InvalidArgumentGrpcError(
        'Geo zone inclusion filter is missing a filter.',
      );
    }

    switch (inclusionFilter.$case) {
      case 'country':
        return this.#toCountryGeoZoneInclusionFilter(inclusionFilter.country);
      case 'province':
        return this.#toProvinceGeoCodeInclusionFilter(inclusionFilter.province);
      case 'city':
        return this.#toCityGeoZoneInclusionFilter(inclusionFilter.city);
      case 'zip':
        return this.#toZipGeoZoneInclusionFilter(inclusionFilter.zip);
    }
  }

  #toGeoZoneToCreate(geoZone: CreateGeoZone): GeoZoneToCreate {
    const zone: CreateGeoZone['zone'] = geoZone.zone;

    if (zone === undefined) {
      throw new InvalidArgumentGrpcError('Geo zone is missing a zone.');
    }

    switch (zone.$case) {
      case 'country':
        return this.#toCountryGeoZone(zone.country);
      case 'province':
        return this.#toProvinceGeoCode(zone.province);
      case 'city':
        return this.#toCityGeoZone(zone.city);
      case 'zip':
        return this.#toZipGeoZone(zone.zip);
    }
  }

  #toProvinceGeoCode(
    province: ProvinceGeoCodeMessage,
  ): ProvinceGeoCodeToCreate {
    return {
      country_code: province.countryCode,
      province_code: province.provinceCode,
      type: GeoZoneType.province,
    };
  }

  #toProvinceGeoCodeInclusionFilter(
    province: ProvinceGeoCodeInclusionFilterMessage,
  ): ProvinceGeoCodeInclusionFilter {
    return {
      country_code: province.countryCode,
      province_code: province.provinceCode,
      type: GeoZoneType.province,
    };
  }

  #toServiceZoneFindQuery(
    query: ServiceZoneFindQueryMessage,
  ): ServiceZoneFindQuery {
    return {
      filters: {
        fulfillmentSetIds: readRepeatedFilter(query.filters?.fulfillmentSetIds),
        ids: readRepeatedFilter(query.filters?.ids),
        includeGeoZones:
          query.filters?.includeGeoZones === undefined
            ? undefined
            : this.#toGeoZoneInclusionFilter(query.filters.includeGeoZones),
        nameLike: query.filters?.nameLike,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toServiceZoneMessage(serviceZone: ServiceZone): ServiceZoneMessage {
    return {
      fulfillmentSetId: serviceZone.fulfillmentSetId,
      id: serviceZone.id,
      name: serviceZone.name,
    };
  }

  #toServiceZoneToCreate(serviceZone: CreateServiceZone): ServiceZoneToCreate {
    return {
      fulfillmentSetId: serviceZone.fulfillmentSetId,
      geoZones: serviceZone.geoZones.map(
        (geoZone: CreateGeoZone): GeoZoneToCreate =>
          this.#toGeoZoneToCreate(geoZone),
      ),
      name: serviceZone.name,
    };
  }

  #toZipGeoZone(zip: ZipGeoZoneMessage): ZipGeoZoneToCreate {
    return {
      city: zip.city,
      country_code: zip.countryCode,
      province_code: zip.provinceCode,
      type: GeoZoneType.zip,
      zip: zip.zip,
    };
  }

  #toZipGeoZoneInclusionFilter(
    zip: ZipGeoZoneInclusionFilterMessage,
  ): ZipGeoZoneInclusionFilter {
    return {
      city: zip.city,
      country_code: zip.countryCode,
      province_code: zip.provinceCode,
      type: GeoZoneType.zip,
      zip: zip.zip,
    };
  }
}

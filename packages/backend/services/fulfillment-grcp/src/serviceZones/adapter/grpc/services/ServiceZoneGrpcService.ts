import 'reflect-metadata';

import {
  InvalidArgumentGrpcError,
  RPC,
  Service,
  UseErrorFilter,
} from '@inversifyjs/grpc-core';
import {
  type CityGeoZone,
  type CityGeoZoneInclusionFilter,
  type CityGeoZoneToCreate,
  type CountryGeoZone,
  type CountryGeoZoneInclusionFilter,
  type CountryGeoZoneToCreate,
  ServiceZoneManagementInputPort,
  type GeoZone,
  type GeoZoneInclusionFilter,
  type GeoZoneToCreate,
  GeoZoneType,
  type ProvinceGeoCode,
  type ProvinceGeoCodeInclusionFilter,
  type ProvinceGeoCodeToCreate,
  type ServiceZone,
  type ServiceZoneToCreate,
  type ZipGeoZone,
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
  type FindServiceZoneRequest,
  type FindServiceZoneResponse,
  type GeoZone as GeoZoneMessage,
  type GeoZoneInclusionFilter as GeoZoneInclusionFilterMessage,
  type ProvinceGeoCode as ProvinceGeoCodeMessage,
  type ProvinceGeoCodeInclusionFilter as ProvinceGeoCodeInclusionFilterMessage,
  type SearchGeoZonesRequest,
  type SearchGeoZonesResponse,
  type SearchServiceZonesRequest,
  type SearchServiceZonesResponse,
  type ServiceZone as ServiceZoneMessage,
  ServiceZoneServiceService,
  type ZipGeoZone as ZipGeoZoneMessage,
  type ZipGeoZoneInclusionFilter as ZipGeoZoneInclusionFilterMessage,
} from '@pimiento/backend-fulfillment-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../../../fulfillmentSets/adapter/grpc/filters/FulfillmentGrpcErrorFilter.js';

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
      geoZones: geoZones.map((geoZone: GeoZone): GeoZoneMessage =>
        this.#toGeoZoneMessage(geoZone),
      ),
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

  @RPC('find')
  public async find(call: {
    request: FindServiceZoneRequest;
  }): Promise<FindServiceZoneResponse> {
    const serviceZones: ServiceZone[] =
      await this.#serviceZoneManagementInputPort.find(
        this.#toServiceZoneFindProperties(call.request),
      );

    return {
      serviceZones: serviceZones.map(
        (serviceZone: ServiceZone): ServiceZoneMessage =>
          this.#toServiceZoneMessage(serviceZone),
      ),
    };
  }

  @RPC('search')
  public async search(call: {
    request: SearchServiceZonesRequest;
  }): Promise<SearchServiceZonesResponse> {
    const serviceZones: ServiceZone[] =
      await this.#serviceZoneManagementInputPort.search({
        fulfillmentSetId: call.request.fulfillmentSetId,
        ids: call.request.ids.length === 0 ? undefined : call.request.ids,
        nameLike: call.request.nameLike,
        page: call.request.page,
        pageSize: call.request.pageSize,
        storeId: call.request.storeId,
      });

    return {
      serviceZones: serviceZones.map(
        (serviceZone: ServiceZone): ServiceZoneMessage =>
          this.#toServiceZoneMessage(serviceZone),
      ),
    };
  }

  @RPC('searchGeoZones')
  public async searchGeoZones(call: {
    request: SearchGeoZonesRequest;
  }): Promise<SearchGeoZonesResponse> {
    const geoZones: GeoZone[] =
      await this.#serviceZoneManagementInputPort.searchGeoZones({
        fulfillmentSetId: call.request.fulfillmentSetId,
        page: call.request.page,
        pageSize: call.request.pageSize,
        serviceZoneId: call.request.serviceZoneId,
        storeId: call.request.storeId,
      });

    return {
      geoZones: geoZones.map((geoZone: GeoZone): GeoZoneMessage =>
        this.#toGeoZoneMessage(geoZone),
      ),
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

  #toCityGeoZoneMessage(city: CityGeoZone): CityGeoZoneMessage {
    return {
      city: city.city,
      countryCode: city.country_code,
      provinceCode: city.province_code,
    };
  }

  #toCountryGeoZoneMessage(country: CountryGeoZone): CountryGeoZoneMessage {
    return {
      countryCode: country.country_code,
    };
  }

  #toGeoZoneMessage(geoZone: GeoZone): GeoZoneMessage {
    return {
      id: geoZone.id,
      serviceZoneId: geoZone.serviceZone.id,
      zone: this.#toGeoZoneMessageZone(geoZone),
    };
  }

  #toGeoZoneMessageZone(geoZone: GeoZone): GeoZoneMessage['zone'] {
    switch (geoZone.type) {
      case GeoZoneType.country:
        return {
          $case: 'country',
          country: this.#toCountryGeoZoneMessage(geoZone),
        };
      case GeoZoneType.province:
        return {
          $case: 'province',
          province: this.#toProvinceGeoCodeMessage(geoZone),
        };
      case GeoZoneType.city:
        return {
          $case: 'city',
          city: this.#toCityGeoZoneMessage(geoZone),
        };
      case GeoZoneType.zip:
        return {
          $case: 'zip',
          zip: this.#toZipGeoZoneMessage(geoZone),
        };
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

  #toProvinceGeoCodeMessage(province: ProvinceGeoCode): ProvinceGeoCodeMessage {
    return {
      countryCode: province.country_code,
      provinceCode: province.province_code,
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

  #toServiceZoneFindProperties(request: FindServiceZoneRequest): {
    ids?: readonly string[];
    includeGeoZones?: GeoZoneInclusionFilter;
  } {
    const properties: {
      ids?: readonly string[];
      includeGeoZones?: GeoZoneInclusionFilter;
    } = {};

    if (request.ids.length > 0) {
      properties.ids = request.ids;
    }

    if (request.includeGeoZones !== undefined) {
      properties.includeGeoZones = this.#toGeoZoneInclusionFilter(
        request.includeGeoZones,
      );
    }

    return properties;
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

  #toZipGeoZoneMessage(zip: ZipGeoZone): ZipGeoZoneMessage {
    return {
      city: zip.city,
      countryCode: zip.country_code,
      provinceCode: zip.province_code,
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

import 'reflect-metadata';

import {
  InvalidArgumentGrpcError,
  RPC,
  Service,
  UseErrorFilter,
} from '@inversifyjs/grpc-core';
import {
  type CityGeoZoneInclusionFilter,
  type CityGeoZoneToCreate,
  type CountryGeoZoneInclusionFilter,
  type CountryGeoZoneToCreate,
  ServiceZoneManagementInputPort,
  type GeoZoneInclusionFilter,
  type GeoZoneToCreate,
  GeoZoneType,
  type ProvinceGeoCodeInclusionFilter,
  type ProvinceGeoCodeToCreate,
  type ServiceZone,
  type ServiceZoneToCreate,
  type ZipGeoZoneInclusionFilter,
  type ZipGeoZoneToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type CityGeoZone as CityGeoZoneMessage,
  type CityGeoZoneInclusionFilter as CityGeoZoneInclusionFilterMessage,
  type CountryGeoZone as CountryGeoZoneMessage,
  type CountryGeoZoneInclusionFilter as CountryGeoZoneInclusionFilterMessage,
  type CreateGeoZone,
  type CreateManyServiceZoneRequest,
  type CreateManyServiceZoneResponse,
  type CreateServiceZone,
  type DeleteManyServiceZoneRequest,
  type DeleteManyServiceZoneResponse,
  type FindServiceZoneRequest,
  type FindServiceZoneResponse,
  type GeoZoneInclusionFilter as GeoZoneInclusionFilterMessage,
  type ProvinceGeoCode as ProvinceGeoCodeMessage,
  type ProvinceGeoCodeInclusionFilter as ProvinceGeoCodeInclusionFilterMessage,
  type ServiceZone as ServiceZoneMessage,
  ServiceZoneServiceService,
  type ZipGeoZone as ZipGeoZoneMessage,
  type ZipGeoZoneInclusionFilter as ZipGeoZoneInclusionFilterMessage,
} from '@pimiento/backend-fulfillment-service-zone-grpc';
import { inject } from 'inversify';

import { ServiceZoneGrpcErrorFilter } from '../filters/ServiceZoneGrpcErrorFilter.js';

@Service(ServiceZoneServiceService)
@UseErrorFilter(ServiceZoneGrpcErrorFilter)
export class ServiceZoneGrpcService {
  readonly #serviceZoneManagementInputPort: ServiceZoneManagementInputPort;

  constructor(
    @inject(ServiceZoneManagementInputPort)
    serviceZoneManagementInputPort: ServiceZoneManagementInputPort,
  ) {
    this.#serviceZoneManagementInputPort = serviceZoneManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyServiceZoneRequest;
  }): Promise<CreateManyServiceZoneResponse> {
    const serviceZones: ServiceZone[] =
      await this.#serviceZoneManagementInputPort.createMany(
        call.request.serviceZones.map(
          (serviceZone: CreateServiceZone): ServiceZoneToCreate =>
            this.#toServiceZoneToCreate(serviceZone),
        ),
      );

    return {
      serviceZones: serviceZones.map(
        (serviceZone: ServiceZone): ServiceZoneMessage =>
          this.#toServiceZoneMessage(serviceZone),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyServiceZoneRequest;
  }): Promise<DeleteManyServiceZoneResponse> {
    await this.#serviceZoneManagementInputPort.deleteMany(call.request.ids);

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

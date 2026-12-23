import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type GeoZone,
  type GeoZoneFindQuery,
  GeoZoneManagementInputPort,
} from '@pimiento/backend-fulfillment-application';
import {
  type FindManyGeoZoneResponse,
  type FindOneGeoZoneResponse,
  type GeoZoneFindQuery as GeoZoneFindQueryMessage,
  GeoZoneServiceService,
} from '@pimiento/backend-fulfillment-grpc';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../../../fulfillmentSets/adapter/grpc/filters/FulfillmentGrpcErrorFilter.js';
import { buildGeoZoneMessage } from '../calculations/buildGeoZoneMessage.js';

@Service(GeoZoneServiceService)
@UseErrorFilter(FulfillmentGrpcErrorFilter)
export class GeoZoneGrpcService {
  readonly #geoZoneManagementInputPort: GeoZoneManagementInputPort;

  constructor(
    @inject(GeoZoneManagementInputPort)
    geoZoneManagementInputPort: GeoZoneManagementInputPort,
  ) {
    this.#geoZoneManagementInputPort = geoZoneManagementInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: GeoZoneFindQueryMessage;
  }): Promise<FindManyGeoZoneResponse> {
    const geoZones: GeoZone[] = await this.#geoZoneManagementInputPort.findMany(
      this.#toGeoZoneFindQuery(call.request),
    );

    return {
      geoZones: geoZones.map(buildGeoZoneMessage),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: GeoZoneFindQueryMessage;
  }): Promise<FindOneGeoZoneResponse> {
    const geoZone: GeoZone | null =
      await this.#geoZoneManagementInputPort.findOne(
        this.#toGeoZoneFindQuery(call.request),
      );

    if (geoZone === null) {
      return {};
    }

    return {
      geoZone: buildGeoZoneMessage(geoZone),
    };
  }

  #toGeoZoneFindQuery(query: GeoZoneFindQueryMessage): GeoZoneFindQuery {
    return {
      filters: {
        fulfillmentSetIds: readRepeatedFilter(query.filters?.fulfillmentSetIds),
        ids: readRepeatedFilter(query.filters?.ids),
        serviceZoneIds: readRepeatedFilter(query.filters?.serviceZoneIds),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }
}

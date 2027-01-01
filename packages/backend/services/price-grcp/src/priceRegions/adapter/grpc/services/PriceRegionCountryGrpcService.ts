import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type PriceRegionCountry,
  type PriceRegionCountryFindQuery,
  PriceRegionCountryManagementInputPort,
} from '@pimiento/backend-price-application';
import {
  type FindManyPriceRegionCountryResponse,
  type FindOnePriceRegionCountryResponse,
  type PriceRegionCountry as PriceRegionCountryMessage,
  type PriceRegionCountryFindQuery as PriceRegionCountryFindQueryMessage,
  PriceRegionCountryServiceService,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { PriceGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/PriceGrpcErrorFilter.js';

@Service(PriceRegionCountryServiceService)
@UseErrorFilter(PriceGrpcErrorFilter)
export class PriceRegionCountryGrpcService {
  readonly #priceRegionCountryManagementInputPort: PriceRegionCountryManagementInputPort;

  constructor(
    @inject(PriceRegionCountryManagementInputPort)
    priceRegionCountryManagementInputPort: PriceRegionCountryManagementInputPort,
  ) {
    this.#priceRegionCountryManagementInputPort =
      priceRegionCountryManagementInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: PriceRegionCountryFindQueryMessage;
  }): Promise<FindManyPriceRegionCountryResponse> {
    const priceRegionCountries: PriceRegionCountry[] =
      await this.#priceRegionCountryManagementInputPort.findMany(
        this.#toPriceRegionCountryFindQuery(call.request),
      );

    return {
      priceRegionCountries: priceRegionCountries.map(
        (priceRegionCountry: PriceRegionCountry): PriceRegionCountryMessage =>
          this.#toPriceRegionCountryMessage(priceRegionCountry),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: PriceRegionCountryFindQueryMessage;
  }): Promise<FindOnePriceRegionCountryResponse> {
    const priceRegionCountry: PriceRegionCountry | null =
      await this.#priceRegionCountryManagementInputPort.findOne(
        this.#toPriceRegionCountryFindQuery(call.request),
      );

    return priceRegionCountry === null
      ? {}
      : {
          priceRegionCountry:
            this.#toPriceRegionCountryMessage(priceRegionCountry),
        };
  }

  #toPriceRegionCountryFindQuery(
    query: PriceRegionCountryFindQueryMessage,
  ): PriceRegionCountryFindQuery {
    return {
      filters: {
        countryCodes: readRepeatedFilter(query.filters?.countryCodes),
        regionIds: readRepeatedFilter(query.filters?.regionIds),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toPriceRegionCountryMessage(
    priceRegionCountry: PriceRegionCountry,
  ): PriceRegionCountryMessage {
    return {
      countryCode: priceRegionCountry.countryCode,
      id: priceRegionCountry.id,
      regionId: priceRegionCountry.regionId,
    };
  }
}

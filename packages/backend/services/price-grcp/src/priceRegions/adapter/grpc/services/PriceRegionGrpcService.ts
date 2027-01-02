import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type PriceRegion,
  type PriceRegionFindQuery,
  PriceRegionManagementInputPort,
  type PriceRegionToCreate,
} from '@pimiento/backend-price-application';
import {
  type CreateManyPriceRegionRequest,
  type CreateManyPriceRegionResponse,
  type CreatePriceRegion,
  type DeleteManyPriceRegionRequest,
  type DeleteManyPriceRegionResponse,
  type FindManyPriceRegionResponse,
  type FindOnePriceRegionResponse,
  type PriceRegion as PriceRegionMessage,
  type PriceRegionFindQuery as PriceRegionFindQueryMessage,
  PriceRegionServiceService,
  type UpdatePriceRegionRequest,
  type UpdatePriceRegionResponse,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { PriceGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/PriceGrpcErrorFilter.js';

@Service(PriceRegionServiceService)
@UseErrorFilter(PriceGrpcErrorFilter)
export class PriceRegionGrpcService {
  readonly #priceRegionManagementInputPort: PriceRegionManagementInputPort;

  constructor(
    @inject(PriceRegionManagementInputPort)
    priceRegionManagementInputPort: PriceRegionManagementInputPort,
  ) {
    this.#priceRegionManagementInputPort = priceRegionManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyPriceRegionRequest;
  }): Promise<CreateManyPriceRegionResponse> {
    const priceRegions: PriceRegion[] =
      await this.#priceRegionManagementInputPort.createMany(
        call.request.priceRegions.map(
          (priceRegion: CreatePriceRegion): PriceRegionToCreate => ({
            countryCodes: priceRegion.countryCodes,
            currencyCode: priceRegion.currencyCode,
            name: priceRegion.name,
            pricesIncludeTax: priceRegion.pricesIncludeTax,
            storeId: priceRegion.storeId,
          }),
        ),
      );

    return {
      priceRegions: priceRegions.map(
        (priceRegion: PriceRegion): PriceRegionMessage =>
          this.#toPriceRegionMessage(priceRegion),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyPriceRegionRequest;
  }): Promise<DeleteManyPriceRegionResponse> {
    await this.#priceRegionManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: PriceRegionFindQueryMessage;
  }): Promise<FindManyPriceRegionResponse> {
    const priceRegions: PriceRegion[] =
      await this.#priceRegionManagementInputPort.findMany(
        this.#toPriceRegionFindQuery(call.request),
      );

    return {
      priceRegions: priceRegions.map(
        (priceRegion: PriceRegion): PriceRegionMessage =>
          this.#toPriceRegionMessage(priceRegion),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: PriceRegionFindQueryMessage;
  }): Promise<FindOnePriceRegionResponse> {
    const priceRegion: PriceRegion | null =
      await this.#priceRegionManagementInputPort.findOne(
        this.#toPriceRegionFindQuery(call.request),
      );

    return priceRegion === null
      ? {}
      : { priceRegion: this.#toPriceRegionMessage(priceRegion) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdatePriceRegionRequest;
  }): Promise<UpdatePriceRegionResponse> {
    const priceRegion: PriceRegion =
      await this.#priceRegionManagementInputPort.update({
        countryCodes: call.request.countryCodes?.values,
        currencyCode: call.request.currencyCode,
        id: call.request.id,
        name: call.request.name,
        pricesIncludeTax: call.request.pricesIncludeTax,
        storeId: call.request.storeId,
      });

    return {
      priceRegion: this.#toPriceRegionMessage(priceRegion),
    };
  }

  #toPriceRegionFindQuery(
    query: PriceRegionFindQueryMessage,
  ): PriceRegionFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toPriceRegionMessage(priceRegion: PriceRegion): PriceRegionMessage {
    return {
      createdAt: priceRegion.createdAt,
      currencyCode: priceRegion.currencyCode,
      id: priceRegion.id,
      name: priceRegion.name,
      pricesIncludeTax: priceRegion.pricesIncludeTax,
      storeId: priceRegion.storeId,
      updatedAt: priceRegion.updatedAt,
    };
  }
}

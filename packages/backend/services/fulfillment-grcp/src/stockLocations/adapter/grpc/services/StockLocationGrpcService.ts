import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type StockLocation,
  type StockLocationFindQuery,
  StockLocationManagementInputPort,
  type StockLocationToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateStockLocation,
  type CreateManyStockLocationRequest,
  type CreateManyStockLocationResponse,
  type DeleteManyStockLocationRequest,
  type DeleteManyStockLocationResponse,
  type StockLocation as StockLocationMessage,
  type StockLocationFindQuery as StockLocationFindQueryMessage,
  StockLocationServiceService,
  type FindManyStockLocationResponse,
  type FindOneStockLocationResponse,
  type UpdateStockLocationRequest,
  type UpdateStockLocationResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../../../fulfillmentSets/adapter/grpc/filters/FulfillmentGrpcErrorFilter.js';
import { buildStockLocationAddress } from '../calculations/buildStockLocationAddress.js';
import { buildStockLocationAddressMessage } from '../calculations/buildStockLocationAddressMessage.js';

@Service(StockLocationServiceService)
@UseErrorFilter(FulfillmentGrpcErrorFilter)
export class StockLocationGrpcService {
  readonly #stockLocationManagementInputPort: StockLocationManagementInputPort;

  constructor(
    @inject(StockLocationManagementInputPort)
    stockLocationManagementInputPort: StockLocationManagementInputPort,
  ) {
    this.#stockLocationManagementInputPort = stockLocationManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyStockLocationRequest;
  }): Promise<CreateManyStockLocationResponse> {
    const stockLocations: StockLocation[] =
      await this.#stockLocationManagementInputPort.createMany(
        call.request.stockLocations.map(
          (stockLocation: CreateStockLocation): StockLocationToCreate => ({
            address: buildStockLocationAddress(stockLocation.address),
            name: stockLocation.name,
            storeId: stockLocation.storeId,
          }),
        ),
      );

    return {
      stockLocations: stockLocations.map(
        (stockLocation: StockLocation): StockLocationMessage =>
          this.#toStockLocationMessage(stockLocation),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyStockLocationRequest;
  }): Promise<DeleteManyStockLocationResponse> {
    await this.#stockLocationManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: StockLocationFindQueryMessage;
  }): Promise<FindManyStockLocationResponse> {
    const stockLocations: StockLocation[] =
      await this.#stockLocationManagementInputPort.findMany(
        this.#toStockLocationFindQuery(call.request),
      );

    return {
      stockLocations: stockLocations.map(
        (stockLocation: StockLocation): StockLocationMessage =>
          this.#toStockLocationMessage(stockLocation),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: StockLocationFindQueryMessage;
  }): Promise<FindOneStockLocationResponse> {
    const stockLocation: StockLocation | null =
      await this.#stockLocationManagementInputPort.findOne(
        this.#toStockLocationFindQuery(call.request),
      );

    if (stockLocation === null) {
      return {};
    }

    return {
      stockLocation: this.#toStockLocationMessage(stockLocation),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateStockLocationRequest;
  }): Promise<UpdateStockLocationResponse> {
    const stockLocation: StockLocation =
      await this.#stockLocationManagementInputPort.update({
        address:
          call.request.address === undefined
            ? undefined
            : buildStockLocationAddress(call.request.address),
        id: call.request.id,
        name: call.request.name,
        storeId: call.request.storeId,
      });

    return {
      stockLocation: this.#toStockLocationMessage(stockLocation),
    };
  }

  #toStockLocationFindQuery(
    query: StockLocationFindQueryMessage,
  ): StockLocationFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        nameLike: query.filters?.nameLike,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toStockLocationMessage(stockLocation: StockLocation): StockLocationMessage {
    return {
      address: buildStockLocationAddressMessage(stockLocation.address),
      createdAt: stockLocation.createdAt,
      id: stockLocation.id,
      name: stockLocation.name,
      storeId: stockLocation.storeId,
      updatedAt: stockLocation.updatedAt,
    };
  }
}

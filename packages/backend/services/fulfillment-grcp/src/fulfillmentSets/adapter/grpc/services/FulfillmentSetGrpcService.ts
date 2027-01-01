import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type FulfillmentSet,
  type FulfillmentSetFindQuery,
  FulfillmentSetManagementInputPort,
  type FulfillmentSetToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateFulfillmentSet,
  type CreateManyFulfillmentSetRequest,
  type CreateManyFulfillmentSetResponse,
  type DeleteManyFulfillmentSetRequest,
  type DeleteManyFulfillmentSetResponse,
  type FulfillmentSet as FulfillmentSetMessage,
  type FulfillmentSetFindQuery as FulfillmentSetFindQueryMessage,
  FulfillmentSetServiceService,
  type FindManyFulfillmentSetResponse,
  type FindOneFulfillmentSetResponse,
  type UpdateFulfillmentSetRequest,
  type UpdateFulfillmentSetResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../filters/FulfillmentGrpcErrorFilter.js';

@Service(FulfillmentSetServiceService)
@UseErrorFilter(FulfillmentGrpcErrorFilter)
export class FulfillmentSetGrpcService {
  readonly #fulfillmentSetManagementInputPort: FulfillmentSetManagementInputPort;

  constructor(
    @inject(FulfillmentSetManagementInputPort)
    fulfillmentSetManagementInputPort: FulfillmentSetManagementInputPort,
  ) {
    this.#fulfillmentSetManagementInputPort = fulfillmentSetManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyFulfillmentSetRequest;
  }): Promise<CreateManyFulfillmentSetResponse> {
    const fulfillmentSets: FulfillmentSet[] =
      await this.#fulfillmentSetManagementInputPort.createMany(
        call.request.fulfillmentSets.map(
          (fulfillmentSet: CreateFulfillmentSet): FulfillmentSetToCreate => ({
            name: fulfillmentSet.name,
            stockLocationId: fulfillmentSet.stockLocationId,
            storeId: fulfillmentSet.storeId,
          }),
        ),
      );

    return {
      fulfillmentSets: fulfillmentSets.map(
        (fulfillmentSet: FulfillmentSet): FulfillmentSetMessage =>
          this.#toFulfillmentSetMessage(fulfillmentSet),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyFulfillmentSetRequest;
  }): Promise<DeleteManyFulfillmentSetResponse> {
    await this.#fulfillmentSetManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: FulfillmentSetFindQueryMessage;
  }): Promise<FindManyFulfillmentSetResponse> {
    const fulfillmentSets: FulfillmentSet[] =
      await this.#fulfillmentSetManagementInputPort.findMany(
        this.#toFulfillmentSetFindQuery(call.request),
      );

    return {
      fulfillmentSets: fulfillmentSets.map(
        (fulfillmentSet: FulfillmentSet): FulfillmentSetMessage =>
          this.#toFulfillmentSetMessage(fulfillmentSet),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: FulfillmentSetFindQueryMessage;
  }): Promise<FindOneFulfillmentSetResponse> {
    const fulfillmentSet: FulfillmentSet | null =
      await this.#fulfillmentSetManagementInputPort.findOne(
        this.#toFulfillmentSetFindQuery(call.request),
      );

    if (fulfillmentSet === null) {
      return {};
    }

    return {
      fulfillmentSet: this.#toFulfillmentSetMessage(fulfillmentSet),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateFulfillmentSetRequest;
  }): Promise<UpdateFulfillmentSetResponse> {
    const fulfillmentSet: FulfillmentSet =
      await this.#fulfillmentSetManagementInputPort.update({
        id: call.request.id,
        name: call.request.name,
        stockLocationId: call.request.stockLocationId,
        storeId: call.request.storeId,
      });

    return {
      fulfillmentSet: this.#toFulfillmentSetMessage(fulfillmentSet),
    };
  }

  #toFulfillmentSetFindQuery(
    query: FulfillmentSetFindQueryMessage,
  ): FulfillmentSetFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        nameLike: query.filters?.nameLike,
        stockLocationIds: readRepeatedFilter(query.filters?.stockLocationIds),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toFulfillmentSetMessage(
    fulfillmentSet: FulfillmentSet,
  ): FulfillmentSetMessage {
    return {
      createdAt: fulfillmentSet.createdAt,
      id: fulfillmentSet.id,
      name: fulfillmentSet.name,
      stockLocationId: fulfillmentSet.stockLocationId,
      storeId: fulfillmentSet.storeId,
      updatedAt: fulfillmentSet.updatedAt,
    };
  }
}

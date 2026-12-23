import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type FulfillmentSet,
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
  FulfillmentSetServiceService,
  type SearchFulfillmentSetsRequest,
  type SearchFulfillmentSetsResponse,
} from '@pimiento/backend-fulfillment-grpc';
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

  @RPC('search')
  public async search(call: {
    request: SearchFulfillmentSetsRequest;
  }): Promise<SearchFulfillmentSetsResponse> {
    const fulfillmentSets: FulfillmentSet[] =
      await this.#fulfillmentSetManagementInputPort.find({
        filters: {
          ids: call.request.ids.length === 0 ? undefined : call.request.ids,
          nameLike: call.request.nameLike,
          storeIds: [call.request.storeId],
        },
        pagination: buildPagination(call.request),
      });

    return {
      fulfillmentSets: fulfillmentSets.map(
        (fulfillmentSet: FulfillmentSet): FulfillmentSetMessage =>
          this.#toFulfillmentSetMessage(fulfillmentSet),
      ),
    };
  }

  #toFulfillmentSetMessage(
    fulfillmentSet: FulfillmentSet,
  ): FulfillmentSetMessage {
    return {
      createdAt: fulfillmentSet.createdAt,
      id: fulfillmentSet.id,
      name: fulfillmentSet.name,
      storeId: fulfillmentSet.storeId,
      updatedAt: fulfillmentSet.updatedAt,
    };
  }
}

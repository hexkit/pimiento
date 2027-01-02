import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type PriceSetToCreate,
  type PriceToCreate,
  type ShippingOption,
  type ShippingOptionFindQuery,
  ShippingOptionManagementInputPort,
  type ShippingOptionToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateShippingOption,
  type CreateManyShippingOptionRequest,
  type CreateManyShippingOptionResponse,
  type DeleteManyShippingOptionRequest,
  type DeleteManyShippingOptionResponse,
  type ShippingOption as ShippingOptionMessage,
  type ShippingOptionFindQuery as ShippingOptionFindQueryMessage,
  type ShippingOptionPrice,
  type ShippingOptionPriceSet,
  ShippingOptionServiceService,
  type FindManyShippingOptionResponse,
  type FindOneShippingOptionResponse,
  type UpdateShippingOptionRequest,
  type UpdateShippingOptionResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../../../fulfillmentSets/adapter/grpc/filters/FulfillmentGrpcErrorFilter.js';

@Service(ShippingOptionServiceService)
@UseErrorFilter(FulfillmentGrpcErrorFilter)
export class ShippingOptionGrpcService {
  readonly #shippingOptionManagementInputPort: ShippingOptionManagementInputPort;

  constructor(
    @inject(ShippingOptionManagementInputPort)
    shippingOptionManagementInputPort: ShippingOptionManagementInputPort,
  ) {
    this.#shippingOptionManagementInputPort = shippingOptionManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyShippingOptionRequest;
  }): Promise<CreateManyShippingOptionResponse> {
    const shippingOptions: ShippingOption[] =
      await this.#shippingOptionManagementInputPort.createMany({
        shippingOptions: call.request.shippingOptions.map(
          (shippingOption: CreateShippingOption): ShippingOptionToCreate => ({
            name: shippingOption.name,
            priceSet: this.#toPriceSetToCreate(
              shippingOption.priceSet ?? { prices: [] },
            ),
            serviceZoneId: shippingOption.serviceZoneId,
            shippingProfileId: shippingOption.shippingProfileId,
          }),
        ),
        storeId: call.request.storeId,
      });

    return {
      shippingOptions: shippingOptions.map(
        (shippingOption: ShippingOption): ShippingOptionMessage =>
          this.#toShippingOptionMessage(shippingOption),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyShippingOptionRequest;
  }): Promise<DeleteManyShippingOptionResponse> {
    await this.#shippingOptionManagementInputPort.deleteMany({
      ids: call.request.ids,
      shippingProfileId: call.request.shippingProfileId,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ShippingOptionFindQueryMessage;
  }): Promise<FindManyShippingOptionResponse> {
    const shippingOptions: ShippingOption[] =
      await this.#shippingOptionManagementInputPort.findMany(
        this.#toShippingOptionFindQuery(call.request),
      );

    return {
      shippingOptions: shippingOptions.map(
        (shippingOption: ShippingOption): ShippingOptionMessage =>
          this.#toShippingOptionMessage(shippingOption),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ShippingOptionFindQueryMessage;
  }): Promise<FindOneShippingOptionResponse> {
    const shippingOption: ShippingOption | null =
      await this.#shippingOptionManagementInputPort.findOne(
        this.#toShippingOptionFindQuery(call.request),
      );

    if (shippingOption === null) {
      return {};
    }

    return {
      shippingOption: this.#toShippingOptionMessage(shippingOption),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateShippingOptionRequest;
  }): Promise<UpdateShippingOptionResponse> {
    const shippingOption: ShippingOption =
      await this.#shippingOptionManagementInputPort.update({
        id: call.request.id,
        name: call.request.name,
        priceSet:
          call.request.priceSet === undefined
            ? undefined
            : this.#toPriceSetToCreate(call.request.priceSet),
        serviceZoneId: call.request.serviceZoneId,
        shippingProfileId: call.request.shippingProfileId,
        storeId: call.request.storeId,
      });

    return {
      shippingOption: this.#toShippingOptionMessage(shippingOption),
    };
  }

  #toPriceSetToCreate(priceSet: ShippingOptionPriceSet): PriceSetToCreate {
    return {
      prices: priceSet.prices.map(
        (price: ShippingOptionPrice): PriceToCreate => ({
          currencyCode: price.currencyCode,
          decimals: price.decimals,
          value: price.value,
        }),
      ),
    };
  }

  #toShippingOptionFindQuery(
    query: ShippingOptionFindQueryMessage,
  ): ShippingOptionFindQuery {
    return {
      filters: {
        fulfillmentSetIds: readRepeatedFilter(query.filters?.fulfillmentSetIds),
        ids: readRepeatedFilter(query.filters?.ids),
        serviceZoneIds: readRepeatedFilter(query.filters?.serviceZoneIds),
        shippingProfileIds: readRepeatedFilter(
          query.filters?.shippingProfileIds,
        ),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toShippingOptionMessage(
    shippingOption: ShippingOption,
  ): ShippingOptionMessage {
    return {
      createdAt: shippingOption.createdAt,
      id: shippingOption.id,
      name: shippingOption.name,
      priceSetId: shippingOption.priceSetId,
      serviceZoneId: shippingOption.serviceZoneId,
      shippingProfileId: shippingOption.shippingProfileId,
      stockLocationId: shippingOption.stockLocationId,
      storeId: shippingOption.storeId,
      updatedAt: shippingOption.updatedAt,
    };
  }
}

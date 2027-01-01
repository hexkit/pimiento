import 'reflect-metadata';

import {
  type FindManyServiceZoneResponse,
  type FindManyShippingOptionResponse,
  type ServiceZone,
  type ServiceZoneFindQuery,
  ServiceZoneServiceClient,
  type ShippingOption as ShippingOptionMessage,
  type ShippingOptionFindFilters,
  type ShippingOptionFindQuery,
  ShippingOptionServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary, type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { inject, injectable } from 'inversify';

import { findInBatches } from '../../../../batches/application/calculations/findInBatches.js';
import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import { FulfillmentServiceUnavailableError } from '../../../application/models/FulfillmentServiceUnavailableError.js';
import { type ShippingOptionDeliveryCriteria } from '../../../application/models/ShippingOptionDeliveryCriteria.js';
import { type FulfillmentDirectoryOutputPort } from '../../../application/ports/FulfillmentDirectoryOutputPort.js';
import { type DeliveryAddress } from '../../../domain/models/DeliveryAddress.js';
import { type ShippingOption } from '../../../domain/models/ShippingOption.js';
import { buildGeoZoneInclusionFilter } from '../calculations/buildGeoZoneInclusionFilter.js';

/**
 * A shipping option takes less than 1 KB, so an answer stays below the 4 MiB
 * that a gRPC client receives.
 */
const IDS_PER_CALL: number = 500;

@injectable()
export class FulfillmentDirectoryGrpcAdapter implements FulfillmentDirectoryOutputPort {
  readonly #serviceZoneServiceClient: ServiceZoneServiceClient;
  readonly #shippingOptionServiceClient: ShippingOptionServiceClient;

  constructor(
    @inject(ServiceZoneServiceClient)
    serviceZoneServiceClient: ServiceZoneServiceClient,
    @inject(ShippingOptionServiceClient)
    shippingOptionServiceClient: ShippingOptionServiceClient,
  ) {
    this.#serviceZoneServiceClient = serviceZoneServiceClient;
    this.#shippingOptionServiceClient = shippingOptionServiceClient;
  }

  public async findCoveringServiceZoneIds(
    storeId: string,
    address: DeliveryAddress,
    deadline: Date,
  ): Promise<string[]> {
    const { serviceZones }: FindManyServiceZoneResponse = await this.#call<
      ServiceZoneFindQuery,
      FindManyServiceZoneResponse
    >(
      this.#serviceZoneServiceClient.findMany.bind(
        this.#serviceZoneServiceClient,
      ),
      {
        filters: {
          fulfillmentSetIds: [],
          ids: [],
          includeGeoZones: buildGeoZoneInclusionFilter(address),
          storeIds: [storeId],
        },
      },
      deadline,
    );

    return serviceZones.map(
      (serviceZone: ServiceZone): string => serviceZone.id,
    );
  }

  public async findDeliveringShippingOptions(
    {
      ids,
      serviceZoneIds,
      shippingProfileIds,
      storeId,
    }: ShippingOptionDeliveryCriteria,
    deadline: Date,
  ): Promise<ShippingOption[]> {
    if (ids?.length === 0 || shippingProfileIds.length === 0) {
      return [];
    }

    return findInBatches(
      serviceZoneIds,
      IDS_PER_CALL,
      async (batchIds: string[]): Promise<ShippingOption[]> =>
        this.#findShippingOptions(
          {
            fulfillmentSetIds: [],
            ids: [...(ids ?? [])],
            serviceZoneIds: batchIds,
            shippingProfileIds: [...shippingProfileIds],
            storeIds: [storeId],
          },
          deadline,
        ),
    );
  }

  public async findShippingOptions(
    ids: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<ShippingOption[]> {
    if (storeIds.length === 0) {
      return [];
    }

    return findInBatches(
      ids,
      IDS_PER_CALL,
      async (batchIds: string[]): Promise<ShippingOption[]> =>
        this.#findShippingOptions(
          {
            fulfillmentSetIds: [],
            ids: batchIds,
            serviceZoneIds: [],
            shippingProfileIds: [],
            storeIds: [...storeIds],
          },
          deadline,
        ),
    );
  }

  async #call<TRequest, TResponse>(
    method: GrpcUnaryMethod<TRequest, TResponse>,
    request: TRequest,
    deadline: Date,
  ): Promise<TResponse> {
    try {
      return await callGrpcUnary(
        method,
        request,
        calculateRemainingMilliseconds(deadline),
      );
    } catch (error: unknown) {
      throw new FulfillmentServiceUnavailableError(error);
    }
  }

  async #findShippingOptions(
    filters: ShippingOptionFindFilters,
    deadline: Date,
  ): Promise<ShippingOption[]> {
    const { shippingOptions }: FindManyShippingOptionResponse =
      await this.#call<ShippingOptionFindQuery, FindManyShippingOptionResponse>(
        this.#shippingOptionServiceClient.findMany.bind(
          this.#shippingOptionServiceClient,
        ),
        { filters },
        deadline,
      );

    return shippingOptions.map(
      (shippingOption: ShippingOptionMessage): ShippingOption => ({
        id: shippingOption.id,
        name: shippingOption.name,
        priceSetId: shippingOption.priceSetId,
        serviceZoneId: shippingOption.serviceZoneId,
        shippingProfileId: shippingOption.shippingProfileId,
        storeId: shippingOption.storeId,
      }),
    );
  }
}

import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type ShippingProfile,
  ShippingProfileManagementInputPort,
  type ShippingProfileToCreate,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateShippingProfile,
  type CreateManyShippingProfileRequest,
  type CreateManyShippingProfileResponse,
  type DeleteManyShippingProfileRequest,
  type DeleteManyShippingProfileResponse,
  type ShippingProfile as ShippingProfileMessage,
  ShippingProfileServiceService,
  type SearchShippingProfilesRequest,
  type SearchShippingProfilesResponse,
  type UpdateShippingProfileRequest,
  type UpdateShippingProfileResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { inject } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../../../fulfillmentSets/adapter/grpc/filters/FulfillmentGrpcErrorFilter.js';

@Service(ShippingProfileServiceService)
@UseErrorFilter(FulfillmentGrpcErrorFilter)
export class ShippingProfileGrpcService {
  readonly #shippingProfileManagementInputPort: ShippingProfileManagementInputPort;

  constructor(
    @inject(ShippingProfileManagementInputPort)
    shippingProfileManagementInputPort: ShippingProfileManagementInputPort,
  ) {
    this.#shippingProfileManagementInputPort =
      shippingProfileManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyShippingProfileRequest;
  }): Promise<CreateManyShippingProfileResponse> {
    const shippingProfiles: ShippingProfile[] =
      await this.#shippingProfileManagementInputPort.createMany(
        call.request.shippingProfiles.map(
          (
            shippingProfile: CreateShippingProfile,
          ): ShippingProfileToCreate => ({
            name: shippingProfile.name,
            storeId: shippingProfile.storeId,
          }),
        ),
      );

    return {
      shippingProfiles: shippingProfiles.map(
        (shippingProfile: ShippingProfile): ShippingProfileMessage =>
          this.#toShippingProfileMessage(shippingProfile),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyShippingProfileRequest;
  }): Promise<DeleteManyShippingProfileResponse> {
    await this.#shippingProfileManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('search')
  public async search(call: {
    request: SearchShippingProfilesRequest;
  }): Promise<SearchShippingProfilesResponse> {
    const shippingProfiles: ShippingProfile[] =
      await this.#shippingProfileManagementInputPort.find({
        filters: {
          ids: call.request.ids.length === 0 ? undefined : call.request.ids,
          nameLike: call.request.nameLike,
          storeIds: [call.request.storeId],
        },
        pagination: buildPagination(call.request),
      });

    return {
      shippingProfiles: shippingProfiles.map(
        (shippingProfile: ShippingProfile): ShippingProfileMessage =>
          this.#toShippingProfileMessage(shippingProfile),
      ),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateShippingProfileRequest;
  }): Promise<UpdateShippingProfileResponse> {
    const shippingProfile: ShippingProfile =
      await this.#shippingProfileManagementInputPort.update({
        id: call.request.id,
        name: call.request.name,
        storeId: call.request.storeId,
      });

    return {
      shippingProfile: this.#toShippingProfileMessage(shippingProfile),
    };
  }

  #toShippingProfileMessage(
    shippingProfile: ShippingProfile,
  ): ShippingProfileMessage {
    return {
      createdAt: shippingProfile.createdAt,
      id: shippingProfile.id,
      name: shippingProfile.name,
      storeId: shippingProfile.storeId,
      updatedAt: shippingProfile.updatedAt,
    };
  }
}

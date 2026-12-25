import 'reflect-metadata';

import {
  type FindManyShippingProfileResponse,
  type ShippingProfile,
  type ShippingProfileFindQuery,
  ShippingProfileServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { inject, injectable } from 'inversify';

import { ShippingProfileDirectoryUnavailableError } from '../../../application/models/ShippingProfileDirectoryUnavailableError.js';
import { type ShippingProfileDirectoryOutputPort } from '../../../application/ports/ShippingProfileDirectoryOutputPort.js';

const FIND_DEADLINE_MILLISECONDS: number = 5000;

@injectable()
export class ShippingProfileDirectoryGrpcAdapter implements ShippingProfileDirectoryOutputPort {
  readonly #shippingProfileServiceClient: ShippingProfileServiceClient;

  constructor(
    @inject(ShippingProfileServiceClient)
    shippingProfileServiceClient: ShippingProfileServiceClient,
  ) {
    this.#shippingProfileServiceClient = shippingProfileServiceClient;
  }

  public async findExisting(
    storeId: string,
    ids: readonly string[],
  ): Promise<string[]> {
    if (ids.length === 0) {
      return [];
    }

    let response: FindManyShippingProfileResponse;

    try {
      response = await callGrpcUnary<
        ShippingProfileFindQuery,
        FindManyShippingProfileResponse
      >(
        this.#shippingProfileServiceClient.findMany.bind(
          this.#shippingProfileServiceClient,
        ),
        { filters: { ids: [...ids], storeIds: [storeId] } },
        FIND_DEADLINE_MILLISECONDS,
      );
    } catch (error: unknown) {
      throw new ShippingProfileDirectoryUnavailableError(error);
    }

    return response.shippingProfiles.map(
      (shippingProfile: ShippingProfile): string => shippingProfile.id,
    );
  }
}

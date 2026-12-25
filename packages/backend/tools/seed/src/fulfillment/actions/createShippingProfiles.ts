import {
  type CreateManyShippingProfileResponse,
  type CreateShippingProfile,
  type ShippingProfile,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { indexIds } from '../../references/calculations/indexIds.js';

export async function createShippingProfiles(
  { shippingProfile: shippingProfileClient }: GrpcClients,
  storeId: string,
  names: readonly string[],
): Promise<Map<string, string>> {
  const { shippingProfiles }: CreateManyShippingProfileResponse =
    await callGrpcUnary(
      shippingProfileClient.createMany.bind(shippingProfileClient),
      {
        shippingProfiles: names.map((name: string): CreateShippingProfile => ({
          name,
          storeId,
        })),
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  return indexIds(
    shippingProfiles,
    (shippingProfile: ShippingProfile): string => shippingProfile.name,
  );
}

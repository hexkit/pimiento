import { type ShippingProfile } from '@pimiento/backend-fulfillment-grpc';
import { type ShippingProfile as HttpShippingProfile } from '@pimiento/backend-http';

export function buildHttpShippingProfile(
  shippingProfile: ShippingProfile | undefined,
): HttpShippingProfile {
  if (shippingProfile === undefined) {
    throw new Error(
      'The shipping profile service answered without a shipping profile',
    );
  }

  return {
    id: shippingProfile.id,
    name: shippingProfile.name,
    storeId: shippingProfile.storeId,
  };
}

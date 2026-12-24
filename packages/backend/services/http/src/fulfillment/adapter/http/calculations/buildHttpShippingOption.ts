import { type ShippingOption } from '@pimiento/backend-fulfillment-grpc';
import {
  type ShippingOption as HttpShippingOption,
  type ShippingOptionPrice,
} from '@pimiento/backend-http';

export function buildHttpShippingOption(
  shippingOption: ShippingOption | undefined,
  prices: readonly ShippingOptionPrice[],
): HttpShippingOption {
  if (shippingOption === undefined) {
    throw new Error(
      'The shipping option service answered without a shipping option',
    );
  }

  return {
    id: shippingOption.id,
    name: shippingOption.name,
    priceSet: {
      id: shippingOption.priceSetId,
      prices: [...prices].sort(
        (first: ShippingOptionPrice, second: ShippingOptionPrice): number =>
          first.currencyCode.localeCompare(second.currencyCode),
      ),
    },
    serviceZoneId: shippingOption.serviceZoneId,
    shippingProfileId: shippingOption.shippingProfileId,
    storeId: shippingOption.storeId,
  };
}

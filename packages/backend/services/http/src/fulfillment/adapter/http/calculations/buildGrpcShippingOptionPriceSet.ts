import { type ShippingOptionPriceSet } from '@pimiento/backend-fulfillment-grpc';
import {
  type ShippingOptionPrice,
  type ShippingOptionPriceSetCreation,
} from '@pimiento/backend-http';

export function buildGrpcShippingOptionPriceSet(
  priceSetCreation: ShippingOptionPriceSetCreation,
): ShippingOptionPriceSet {
  return {
    prices: priceSetCreation.prices.map(
      (
        price: ShippingOptionPrice,
      ): ShippingOptionPriceSet['prices'][number] => ({
        currencyCode: price.currencyCode,
        decimals: price.decimals,
        value: BigInt(price.value),
      }),
    ),
  };
}

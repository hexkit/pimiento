import {
  type ProductVariantPrice,
  type ProductVariantPriceSetCreation,
} from '@pimiento/backend-http';
import {
  type ProductVariantPrice as ProductVariantPriceMessage,
  type ProductVariantPriceSet,
} from '@pimiento/backend-product-grpc';

export function buildGrpcProductVariantPriceSet(
  priceSetCreation: ProductVariantPriceSetCreation,
): ProductVariantPriceSet {
  return {
    prices: priceSetCreation.prices.map(
      (price: ProductVariantPrice): ProductVariantPriceMessage => ({
        currencyCode: price.currencyCode,
        decimals: price.decimals,
        value: BigInt(price.value),
      }),
    ),
  };
}

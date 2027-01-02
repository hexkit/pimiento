import { buildProductDetailsHref } from '../../productDetails/calculations/buildProductDetailsHref.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';

export function buildChosenProductHref(
  { productId, productVariantId, storeId }: CartItemChoice,
  failureCodes: readonly CartAdditionFailureCode[],
): string {
  const query: URLSearchParams = new URLSearchParams([
    ['variant', productVariantId],
    ...failureCodes.map((code: CartAdditionFailureCode): [string, string] => [
      'addition',
      code,
    ]),
  ]);

  return `${buildProductDetailsHref(storeId, productId)}?${query.toString()}`;
}

import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { buildCartHref } from './buildCartHref.ts';
import { buildChosenProductHref } from './buildChosenProductHref.ts';

interface StoppedAddition {
  /** Those of the items before this one. */
  earlierFailureCodes: readonly CartAdditionFailureCode[];
  /** Undefined when the shopper has to answer a question. */
  failureCode: CartAdditionFailureCode | undefined;
  isProductGone: boolean;
  pendingCartItem: PendingCartItem;
}

/** The page that says why an item that waited is not in the cart. A product that is gone has no page. */
export function buildPendingCartItemHref({
  earlierFailureCodes,
  failureCode,
  isProductGone,
  pendingCartItem,
}: StoppedAddition): string {
  if (isProductGone) {
    return buildCartHref([
      ...earlierFailureCodes,
      failureCode === 'addition-in-doubt'
        ? failureCode
        : 'product-variant-not-found',
    ]);
  }

  return buildChosenProductHref(
    pendingCartItem,
    failureCode === undefined
      ? earlierFailureCodes
      : [...earlierFailureCodes, failureCode],
  );
}

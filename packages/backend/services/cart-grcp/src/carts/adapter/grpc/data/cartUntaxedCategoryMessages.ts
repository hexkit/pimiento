import { UntaxedCategory } from '@pimiento/backend-cart-application';
import { CartUntaxedCategory } from '@pimiento/backend-cart-grpc';

export const CART_UNTAXED_CATEGORY_MESSAGES: Readonly<
  Record<UntaxedCategory, CartUntaxedCategory>
> = {
  [UntaxedCategory.exempt]: CartUntaxedCategory.CART_UNTAXED_CATEGORY_EXEMPT,
  [UntaxedCategory.export]: CartUntaxedCategory.CART_UNTAXED_CATEGORY_EXPORT,
  [UntaxedCategory.intraCommunity]:
    CartUntaxedCategory.CART_UNTAXED_CATEGORY_INTRA_COMMUNITY,
  [UntaxedCategory.outOfScope]:
    CartUntaxedCategory.CART_UNTAXED_CATEGORY_OUT_OF_SCOPE,
  [UntaxedCategory.reverseCharge]:
    CartUntaxedCategory.CART_UNTAXED_CATEGORY_REVERSE_CHARGE,
  [UntaxedCategory.zeroRated]:
    CartUntaxedCategory.CART_UNTAXED_CATEGORY_ZERO_RATED,
};

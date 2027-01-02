import {
  userErrorDomain,
  UserErrorReason,
} from '@pimiento/backend-auth-user-grpc';
import { cartErrorDomain, CartErrorReason } from '@pimiento/backend-cart-grpc';
import {
  fulfillmentErrorDomain,
  FulfillmentErrorReason,
} from '@pimiento/backend-fulfillment-grpc';
import { type ProblemCode } from '@pimiento/backend-http';
import {
  priceErrorDomain,
  PriceErrorReason,
} from '@pimiento/backend-price-currency-grpc';
import {
  productErrorDomain,
  ProductErrorReason,
} from '@pimiento/backend-product-grpc';
import {
  storeErrorDomain,
  StoreErrorReason,
} from '@pimiento/backend-store-store-grpc';
import { taxErrorDomain, TaxErrorReason } from '@pimiento/backend-tax-grpc';

type CartFailureReason = Exclude<
  CartErrorReason,
  CartErrorReason.CART_ERROR_REASON_UNSPECIFIED | CartErrorReason.UNRECOGNIZED
>;

type FulfillmentFailureReason = Exclude<
  FulfillmentErrorReason,
  | FulfillmentErrorReason.FULFILLMENT_ERROR_REASON_UNSPECIFIED
  | FulfillmentErrorReason.UNRECOGNIZED
>;

type PriceFailureReason = Exclude<
  PriceErrorReason,
  | PriceErrorReason.PRICE_ERROR_REASON_UNSPECIFIED
  | PriceErrorReason.UNRECOGNIZED
>;

type ProductFailureReason = Exclude<
  ProductErrorReason,
  | ProductErrorReason.PRODUCT_ERROR_REASON_UNSPECIFIED
  | ProductErrorReason.UNRECOGNIZED
>;

type StoreFailureReason = Exclude<
  StoreErrorReason,
  | StoreErrorReason.STORE_ERROR_REASON_UNSPECIFIED
  | StoreErrorReason.UNRECOGNIZED
>;

type TaxFailureReason = Exclude<
  TaxErrorReason,
  TaxErrorReason.TAX_ERROR_REASON_UNSPECIFIED | TaxErrorReason.UNRECOGNIZED
>;

type UserFailureReason = Exclude<
  UserErrorReason,
  UserErrorReason.USER_ERROR_REASON_UNSPECIFIED | UserErrorReason.UNRECOGNIZED
>;

type ProblemCodeByReason = Readonly<Record<string, ProblemCode | undefined>>;

const NO_HTTP_OPERATION_CAUSES_IT: undefined = undefined;

const PROBLEM_CODE_BY_CART_ERROR_REASON: Readonly<
  Record<CartFailureReason, ProblemCode | undefined>
> = {
  [CartErrorReason.CART_ALREADY_COMPLETED]: 'cart-already-completed',
  [CartErrorReason.CART_ALREADY_OPEN]: 'cart-already-open',
  [CartErrorReason.CART_AMOUNT_CHANGED]: NO_HTTP_OPERATION_CAUSES_IT,
  [CartErrorReason.CART_CHANGED]: 'cart-changed',
  [CartErrorReason.CART_COUNTRY_CHANGED]: 'cart-country-changed',
  [CartErrorReason.CART_COUNTRY_MISMATCH]: 'cart-country-mismatch',
  [CartErrorReason.CART_DATABASE_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.CART_ITEM_NOT_FOUND]: 'cart-item-not-found',
  [CartErrorReason.CART_LIMIT_REACHED]: 'cart-limit-reached',
  [CartErrorReason.CART_NOT_COMPLETABLE]: NO_HTTP_OPERATION_CAUSES_IT,
  [CartErrorReason.CART_NOT_FOUND]: 'cart-not-found',
  [CartErrorReason.CART_SHIPPING_METHOD_NOT_FOUND]:
    'cart-shipping-method-not-found',
  [CartErrorReason.COUNTRY_NOT_SERVED]: 'country-not-served',
  [CartErrorReason.FULFILLMENT_SERVICE_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.INVALID_CART]: 'invalid-request',
  [CartErrorReason.INVALID_CART_QUERY]: 'invalid-request',
  [CartErrorReason.PRICE_SERVICE_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.PRODUCT_SERVICE_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.PRODUCT_VARIANT_NOT_FOUND]: 'product-variant-not-found',
  [CartErrorReason.PRODUCT_VARIANT_NOT_PRICED]: 'product-variant-not-priced',
  [CartErrorReason.PRODUCT_VARIANT_NOT_SHIPPABLE]:
    'product-variant-not-shippable',
  [CartErrorReason.SHIPPING_OPTION_NOT_AVAILABLE]:
    'shipping-option-not-available',
  [CartErrorReason.SHIPPING_OPTION_NOT_FOUND]: 'shipping-option-not-found',
  [CartErrorReason.STORE_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.STORE_NOT_FOUND]: 'store-not-found',
  [CartErrorReason.TAX_SERVICE_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.USER_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [CartErrorReason.USER_NOT_FOUND]: 'authentication-required',
};

const PROBLEM_CODE_BY_FULFILLMENT_ERROR_REASON: Readonly<
  Record<FulfillmentFailureReason, ProblemCode>
> = {
  [FulfillmentErrorReason.CURRENCY_NOT_FOUND]: 'currency-not-found',
  [FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE]:
    'service-unavailable',
  [FulfillmentErrorReason.FULFILLMENT_SET_NOT_FOUND]:
    'fulfillment-set-not-found',
  [FulfillmentErrorReason.GEO_ZONE_NOT_FOUND]: 'geo-zone-not-found',
  [FulfillmentErrorReason.INVALID_FULFILLMENT_QUERY]: 'invalid-request',
  [FulfillmentErrorReason.INVALID_GEO_ZONE_CODE]: 'invalid-request',
  [FulfillmentErrorReason.INVALID_PRICE]: 'invalid-request',
  [FulfillmentErrorReason.INVALID_STOCK_LOCATION]: 'invalid-request',
  [FulfillmentErrorReason.PRICE_SERVICE_UNAVAILABLE]: 'service-unavailable',
  [FulfillmentErrorReason.SERVICE_ZONE_NOT_FOUND]: 'service-zone-not-found',
  [FulfillmentErrorReason.SHIPPING_OPTION_NOT_FOUND]:
    'shipping-option-not-found',
  [FulfillmentErrorReason.SHIPPING_PROFILE_NOT_FOUND]:
    'shipping-profile-not-found',
  [FulfillmentErrorReason.STOCK_LOCATION_IN_USE]: 'stock-location-in-use',
  [FulfillmentErrorReason.STOCK_LOCATION_NOT_FOUND]: 'stock-location-not-found',
  [FulfillmentErrorReason.STORE_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [FulfillmentErrorReason.STORE_NOT_FOUND]: 'store-not-found',
  [FulfillmentErrorReason.TOO_MANY_GEO_ZONES]: 'invalid-request',
};

const PROBLEM_CODE_BY_PRICE_ERROR_REASON: Readonly<
  Record<PriceFailureReason, ProblemCode | undefined>
> = {
  [PriceErrorReason.CURRENCY_CODE_ALREADY_USED]: 'currency-code-already-used',
  [PriceErrorReason.CURRENCY_IN_USE]: 'currency-in-use',
  [PriceErrorReason.CURRENCY_NOT_FOUND]: 'currency-not-found',
  [PriceErrorReason.CURRENCY_SYMBOL_ALREADY_USED]:
    'currency-symbol-already-used',
  [PriceErrorReason.INVALID_CURRENCY]: 'invalid-request',
  [PriceErrorReason.INVALID_PRICE]: NO_HTTP_OPERATION_CAUSES_IT,
  [PriceErrorReason.INVALID_PRICE_REGION]: 'invalid-request',
  [PriceErrorReason.INVALID_PRICE_REGION_QUERY]: 'invalid-request',
  [PriceErrorReason.PRICE_DATABASE_UNAVAILABLE]: 'service-unavailable',
  [PriceErrorReason.PRICE_REGION_COUNTRY_ALREADY_USED]:
    'price-region-country-already-used',
  [PriceErrorReason.PRICE_REGION_NOT_FOUND]: 'price-region-not-found',
  [PriceErrorReason.PRICE_SET_NOT_FOUND]: NO_HTTP_OPERATION_CAUSES_IT,
  [PriceErrorReason.STORE_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [PriceErrorReason.STORE_NOT_FOUND]: 'store-not-found',
};

const PROBLEM_CODE_BY_PRODUCT_ERROR_REASON: Readonly<
  Record<ProductFailureReason, ProblemCode>
> = {
  [ProductErrorReason.CURRENCY_NOT_FOUND]: 'currency-not-found',
  [ProductErrorReason.INVALID_PRICE]: 'invalid-request',
  [ProductErrorReason.INVALID_PRODUCT]: 'invalid-request',
  [ProductErrorReason.INVALID_PRODUCT_CATEGORY_PARENT]:
    'invalid-product-category-parent',
  [ProductErrorReason.INVALID_PRODUCT_QUERY]: 'invalid-request',
  [ProductErrorReason.INVALID_PRODUCT_VARIANT_OPTIONS]:
    'invalid-product-variant-options',
  [ProductErrorReason.PRICE_SERVICE_UNAVAILABLE]: 'service-unavailable',
  [ProductErrorReason.PRODUCT_CATEGORY_HANDLE_ALREADY_USED]:
    'product-category-handle-already-used',
  [ProductErrorReason.PRODUCT_CATEGORY_HAS_CHILDREN]:
    'product-category-has-children',
  [ProductErrorReason.PRODUCT_CATEGORY_NOT_FOUND]: 'product-category-not-found',
  [ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE]: 'service-unavailable',
  [ProductErrorReason.PRODUCT_HANDLE_ALREADY_USED]:
    'product-handle-already-used',
  [ProductErrorReason.PRODUCT_IMAGE_NOT_FOUND]: 'product-image-not-found',
  [ProductErrorReason.PRODUCT_INDEX_UNAVAILABLE]: 'service-unavailable',
  [ProductErrorReason.PRODUCT_NOT_FOUND]: 'product-not-found',
  [ProductErrorReason.PRODUCT_OPTION_IN_USE]: 'product-option-in-use',
  [ProductErrorReason.PRODUCT_OPTION_NOT_FOUND]: 'product-option-not-found',
  [ProductErrorReason.PRODUCT_TAG_NOT_FOUND]: 'product-tag-not-found',
  [ProductErrorReason.PRODUCT_TAG_VALUE_ALREADY_USED]:
    'product-tag-value-already-used',
  [ProductErrorReason.PRODUCT_TYPE_NOT_FOUND]: 'product-type-not-found',
  [ProductErrorReason.PRODUCT_TYPE_VALUE_ALREADY_USED]:
    'product-type-value-already-used',
  [ProductErrorReason.PRODUCT_VARIANT_CODE_ALREADY_USED]:
    'product-variant-code-already-used',
  [ProductErrorReason.PRODUCT_VARIANT_NOT_FOUND]: 'product-variant-not-found',
  [ProductErrorReason.PRODUCT_VARIANT_OPTIONS_ALREADY_USED]:
    'product-variant-options-already-used',
  [ProductErrorReason.SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE]:
    'service-unavailable',
  [ProductErrorReason.SHIPPING_PROFILE_NOT_FOUND]: 'shipping-profile-not-found',
  [ProductErrorReason.STORE_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [ProductErrorReason.STORE_NOT_FOUND]: 'store-not-found',
  [ProductErrorReason.TAX_CLASS_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [ProductErrorReason.TAX_CLASS_NOT_FOUND]: 'tax-class-not-found',
};

const PROBLEM_CODE_BY_STORE_ERROR_REASON: Readonly<
  Record<StoreFailureReason, ProblemCode>
> = {
  [StoreErrorReason.INVALID_STORE]: 'invalid-store',
  [StoreErrorReason.INVALID_STORE_QUERY]: 'invalid-request',
  [StoreErrorReason.STORE_DATABASE_UNAVAILABLE]: 'service-unavailable',
  [StoreErrorReason.STORE_NAME_ALREADY_USED]: 'store-name-already-used',
  [StoreErrorReason.STORE_NOT_FOUND]: 'store-not-found',
  [StoreErrorReason.USER_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [StoreErrorReason.USER_NOT_FOUND]: 'user-not-found',
};

const PROBLEM_CODE_BY_TAX_ERROR_REASON: Readonly<
  Record<TaxFailureReason, ProblemCode | undefined>
> = {
  [TaxErrorReason.INVALID_TAX]: 'invalid-request',
  [TaxErrorReason.INVALID_TAXABLE_ORDER]: NO_HTTP_OPERATION_CAUSES_IT,
  [TaxErrorReason.INVALID_TAX_CLASS]: 'invalid-request',
  [TaxErrorReason.INVALID_TAX_QUERY]: 'invalid-request',
  [TaxErrorReason.INVALID_TAX_REQUIREMENT]: 'invalid-request',
  [TaxErrorReason.INVALID_TAX_RULE]: 'invalid-request',
  [TaxErrorReason.INVALID_TAX_ZONE]: 'invalid-request',
  [TaxErrorReason.STORE_DIRECTORY_UNAVAILABLE]: 'service-unavailable',
  [TaxErrorReason.STORE_NOT_FOUND]: 'store-not-found',
  [TaxErrorReason.TAX_CLASS_IN_USE]: 'tax-class-in-use',
  [TaxErrorReason.TAX_CLASS_NAME_ALREADY_USED]: 'tax-class-name-already-used',
  [TaxErrorReason.TAX_CLASS_NOT_FOUND]: 'tax-class-not-found',
  [TaxErrorReason.TAX_CURRENCY_MISMATCH]: NO_HTTP_OPERATION_CAUSES_IT,
  [TaxErrorReason.TAX_DATABASE_UNAVAILABLE]: 'service-unavailable',
  [TaxErrorReason.TAX_IN_USE]: 'tax-in-use',
  [TaxErrorReason.TAX_NOT_FOUND]: 'tax-not-found',
  [TaxErrorReason.TAX_RELATION_CYCLE]: 'tax-relation-cycle',
  [TaxErrorReason.TAX_REQUIREMENT_IN_USE]: 'tax-requirement-in-use',
  [TaxErrorReason.TAX_REQUIREMENT_NOT_FOUND]: 'tax-requirement-not-found',
  [TaxErrorReason.TAX_RULE_NOT_FOUND]: 'tax-rule-not-found',
  [TaxErrorReason.TAX_RULE_RANK_ALREADY_USED]: 'tax-rule-rank-already-used',
  [TaxErrorReason.TAX_ZONE_IN_USE]: 'tax-zone-in-use',
  [TaxErrorReason.TAX_ZONE_NOT_FOUND]: 'tax-zone-not-found',
};

const PROBLEM_CODE_BY_USER_ERROR_REASON: Readonly<
  Record<UserFailureReason, ProblemCode | undefined>
> = {
  [UserErrorReason.ACCESS_FORBIDDEN]: 'forbidden',
  [UserErrorReason.ACCESS_TOKEN_STORE_UNAVAILABLE]: 'service-unavailable',
  [UserErrorReason.ATTEMPT_STORE_UNAVAILABLE]: 'service-unavailable',
  [UserErrorReason.AUTHENTICATION_FAILED]: 'authentication-failed',
  [UserErrorReason.EMAIL_ALREADY_VERIFIED]: NO_HTTP_OPERATION_CAUSES_IT,
  [UserErrorReason.EMAIL_NOT_VERIFIED]: 'email-not-verified',
  [UserErrorReason.INVALID_ACCESS_TOKEN]: 'authentication-required',
  [UserErrorReason.INVALID_EMAIL_VERIFICATION_TOKEN]:
    'invalid-verification-token',
  [UserErrorReason.INVALID_ID_TOKEN]: 'invalid-id-token',
  [UserErrorReason.INVALID_PASSWORD_RESET_TOKEN]:
    'invalid-password-reset-token',
  [UserErrorReason.INVALID_USER]: 'invalid-user',
  [UserErrorReason.INVALID_USER_IDS]: NO_HTTP_OPERATION_CAUSES_IT,
  [UserErrorReason.INVALID_USER_QUERY]: 'invalid-request',
  [UserErrorReason.OAUTH_IDENTITY_ALREADY_USED]: 'oauth-identity-already-used',
  [UserErrorReason.OAUTH_ISSUER_ALREADY_LINKED]: NO_HTTP_OPERATION_CAUSES_IT,
  [UserErrorReason.OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE]:
    'service-unavailable',
  [UserErrorReason.OAUTH_NONCE_STORE_UNAVAILABLE]: 'service-unavailable',
  [UserErrorReason.TOO_MANY_ATTEMPTS]: 'too-many-attempts',
  [UserErrorReason.USER_EMAIL_ALREADY_USED]: 'email-already-used',
  [UserErrorReason.USER_NOT_FOUND]: NO_HTTP_OPERATION_CAUSES_IT,
};

export const problemCodeByReasonByGrpcErrorDomain: ReadonlyMap<
  string,
  ProblemCodeByReason
> = new Map<string, ProblemCodeByReason>([
  [cartErrorDomain, PROBLEM_CODE_BY_CART_ERROR_REASON],
  [fulfillmentErrorDomain, PROBLEM_CODE_BY_FULFILLMENT_ERROR_REASON],
  [priceErrorDomain, PROBLEM_CODE_BY_PRICE_ERROR_REASON],
  [productErrorDomain, PROBLEM_CODE_BY_PRODUCT_ERROR_REASON],
  [storeErrorDomain, PROBLEM_CODE_BY_STORE_ERROR_REASON],
  [taxErrorDomain, PROBLEM_CODE_BY_TAX_ERROR_REASON],
  [userErrorDomain, PROBLEM_CODE_BY_USER_ERROR_REASON],
]);

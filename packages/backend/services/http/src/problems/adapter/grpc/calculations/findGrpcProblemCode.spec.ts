import { beforeAll, describe, expect, it } from 'vitest';

import { type GrpcErrorDetails } from '@pimiento/backend-grpc';
import { type ProblemCode } from '@pimiento/backend-http';

import { findGrpcProblemCode } from './findGrpcProblemCode.js';

describe(findGrpcProblemCode, () => {
  describe.each<[string, GrpcErrorDetails, ProblemCode | undefined]>([
    [
      'the FULFILLMENT_DATABASE_UNAVAILABLE fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'FULFILLMENT_DATABASE_UNAVAILABLE',
      },
      'service-unavailable',
    ],
    [
      'the FULFILLMENT_SET_NOT_FOUND fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'FULFILLMENT_SET_NOT_FOUND',
      },
      'fulfillment-set-not-found',
    ],
    [
      'the SHIPPING_PROFILE_NOT_FOUND fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'SHIPPING_PROFILE_NOT_FOUND',
      },
      'shipping-profile-not-found',
    ],
    [
      'the STOCK_LOCATION_NOT_FOUND fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'STOCK_LOCATION_NOT_FOUND',
      },
      'stock-location-not-found',
    ],
    [
      'the STOCK_LOCATION_IN_USE fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'STOCK_LOCATION_IN_USE',
      },
      'stock-location-in-use',
    ],
    [
      'the INVALID_STOCK_LOCATION fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'INVALID_STOCK_LOCATION',
      },
      'invalid-request',
    ],
    [
      'the STORE_DIRECTORY_UNAVAILABLE fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'STORE_DIRECTORY_UNAVAILABLE',
      },
      'service-unavailable',
    ],
    [
      'the STORE_NOT_FOUND fulfillment reason',
      { domain: 'fulfillment.fulfillment.v1', reason: 'STORE_NOT_FOUND' },
      'store-not-found',
    ],
    [
      'the INVALID_FULFILLMENT_QUERY fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'INVALID_FULFILLMENT_QUERY',
      },
      'invalid-request',
    ],
    [
      'the INVALID_GEO_ZONE_CODE fulfillment reason',
      { domain: 'fulfillment.fulfillment.v1', reason: 'INVALID_GEO_ZONE_CODE' },
      'invalid-request',
    ],
    [
      'the GEO_ZONE_NOT_FOUND fulfillment reason',
      { domain: 'fulfillment.fulfillment.v1', reason: 'GEO_ZONE_NOT_FOUND' },
      'geo-zone-not-found',
    ],
    [
      'the SERVICE_ZONE_NOT_FOUND fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'SERVICE_ZONE_NOT_FOUND',
      },
      'service-zone-not-found',
    ],
    [
      'the TOO_MANY_GEO_ZONES fulfillment reason',
      { domain: 'fulfillment.fulfillment.v1', reason: 'TOO_MANY_GEO_ZONES' },
      'invalid-request',
    ],
    [
      'the CURRENCY_NOT_FOUND fulfillment reason',
      { domain: 'fulfillment.fulfillment.v1', reason: 'CURRENCY_NOT_FOUND' },
      'currency-not-found',
    ],
    [
      'the INVALID_PRICE fulfillment reason',
      { domain: 'fulfillment.fulfillment.v1', reason: 'INVALID_PRICE' },
      'invalid-request',
    ],
    [
      'the PRICE_SERVICE_UNAVAILABLE fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'PRICE_SERVICE_UNAVAILABLE',
      },
      'service-unavailable',
    ],
    [
      'the SHIPPING_OPTION_NOT_FOUND fulfillment reason',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'SHIPPING_OPTION_NOT_FOUND',
      },
      'shipping-option-not-found',
    ],
    [
      'the CURRENCY_CODE_ALREADY_USED price reason',
      { domain: 'price.currency.v1', reason: 'CURRENCY_CODE_ALREADY_USED' },
      'currency-code-already-used',
    ],
    [
      'the CURRENCY_IN_USE price reason',
      { domain: 'price.currency.v1', reason: 'CURRENCY_IN_USE' },
      'currency-in-use',
    ],
    [
      'the CURRENCY_NOT_FOUND price reason',
      { domain: 'price.currency.v1', reason: 'CURRENCY_NOT_FOUND' },
      'currency-not-found',
    ],
    [
      'the CURRENCY_SYMBOL_ALREADY_USED price reason',
      { domain: 'price.currency.v1', reason: 'CURRENCY_SYMBOL_ALREADY_USED' },
      'currency-symbol-already-used',
    ],
    [
      'the INVALID_CURRENCY price reason',
      { domain: 'price.currency.v1', reason: 'INVALID_CURRENCY' },
      'invalid-request',
    ],
    [
      'the INVALID_PRICE price reason',
      { domain: 'price.currency.v1', reason: 'INVALID_PRICE' },
      undefined,
    ],
    [
      'the INVALID_PRICE_REGION price reason',
      { domain: 'price.currency.v1', reason: 'INVALID_PRICE_REGION' },
      'invalid-request',
    ],
    [
      'the INVALID_PRICE_REGION_QUERY price reason',
      { domain: 'price.currency.v1', reason: 'INVALID_PRICE_REGION_QUERY' },
      'invalid-request',
    ],
    [
      'the PRICE_DATABASE_UNAVAILABLE price reason',
      { domain: 'price.currency.v1', reason: 'PRICE_DATABASE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the PRICE_REGION_COUNTRY_ALREADY_USED price reason',
      {
        domain: 'price.currency.v1',
        reason: 'PRICE_REGION_COUNTRY_ALREADY_USED',
      },
      'price-region-country-already-used',
    ],
    [
      'the PRICE_REGION_NOT_FOUND price reason',
      { domain: 'price.currency.v1', reason: 'PRICE_REGION_NOT_FOUND' },
      'price-region-not-found',
    ],
    [
      'the PRICE_SET_NOT_FOUND price reason',
      { domain: 'price.currency.v1', reason: 'PRICE_SET_NOT_FOUND' },
      undefined,
    ],
    [
      'the STORE_DIRECTORY_UNAVAILABLE price reason',
      { domain: 'price.currency.v1', reason: 'STORE_DIRECTORY_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the STORE_NOT_FOUND price reason',
      { domain: 'price.currency.v1', reason: 'STORE_NOT_FOUND' },
      'store-not-found',
    ],
    [
      'the CURRENCY_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'CURRENCY_NOT_FOUND' },
      'currency-not-found',
    ],
    [
      'the INVALID_PRICE product reason',
      { domain: 'product.product.v1', reason: 'INVALID_PRICE' },
      'invalid-request',
    ],
    [
      'the INVALID_PRODUCT product reason',
      { domain: 'product.product.v1', reason: 'INVALID_PRODUCT' },
      'invalid-request',
    ],
    [
      'the INVALID_PRODUCT_CATEGORY_PARENT product reason',
      {
        domain: 'product.product.v1',
        reason: 'INVALID_PRODUCT_CATEGORY_PARENT',
      },
      'invalid-product-category-parent',
    ],
    [
      'the INVALID_PRODUCT_QUERY product reason',
      { domain: 'product.product.v1', reason: 'INVALID_PRODUCT_QUERY' },
      'invalid-request',
    ],
    [
      'the INVALID_PRODUCT_VARIANT_OPTIONS product reason',
      {
        domain: 'product.product.v1',
        reason: 'INVALID_PRODUCT_VARIANT_OPTIONS',
      },
      'invalid-product-variant-options',
    ],
    [
      'the PRICE_SERVICE_UNAVAILABLE product reason',
      { domain: 'product.product.v1', reason: 'PRICE_SERVICE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the PRODUCT_CATEGORY_HANDLE_ALREADY_USED product reason',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_CATEGORY_HANDLE_ALREADY_USED',
      },
      'product-category-handle-already-used',
    ],
    [
      'the PRODUCT_CATEGORY_HAS_CHILDREN product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_CATEGORY_HAS_CHILDREN' },
      'product-category-has-children',
    ],
    [
      'the PRODUCT_CATEGORY_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_CATEGORY_NOT_FOUND' },
      'product-category-not-found',
    ],
    [
      'the PRODUCT_DATABASE_UNAVAILABLE product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_DATABASE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the PRODUCT_INDEX_UNAVAILABLE product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_INDEX_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the PRODUCT_HANDLE_ALREADY_USED product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_HANDLE_ALREADY_USED' },
      'product-handle-already-used',
    ],
    [
      'the PRODUCT_IMAGE_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_IMAGE_NOT_FOUND' },
      'product-image-not-found',
    ],
    [
      'the PRODUCT_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_NOT_FOUND' },
      'product-not-found',
    ],
    [
      'the PRODUCT_OPTION_IN_USE product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_OPTION_IN_USE' },
      'product-option-in-use',
    ],
    [
      'the PRODUCT_OPTION_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_OPTION_NOT_FOUND' },
      'product-option-not-found',
    ],
    [
      'the PRODUCT_TAG_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_TAG_NOT_FOUND' },
      'product-tag-not-found',
    ],
    [
      'the PRODUCT_TAG_VALUE_ALREADY_USED product reason',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_TAG_VALUE_ALREADY_USED',
      },
      'product-tag-value-already-used',
    ],
    [
      'the PRODUCT_TYPE_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_TYPE_NOT_FOUND' },
      'product-type-not-found',
    ],
    [
      'the PRODUCT_TYPE_VALUE_ALREADY_USED product reason',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_TYPE_VALUE_ALREADY_USED',
      },
      'product-type-value-already-used',
    ],
    [
      'the PRODUCT_VARIANT_CODE_ALREADY_USED product reason',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_VARIANT_CODE_ALREADY_USED',
      },
      'product-variant-code-already-used',
    ],
    [
      'the PRODUCT_VARIANT_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'PRODUCT_VARIANT_NOT_FOUND' },
      'product-variant-not-found',
    ],
    [
      'the PRODUCT_VARIANT_OPTIONS_ALREADY_USED product reason',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_VARIANT_OPTIONS_ALREADY_USED',
      },
      'product-variant-options-already-used',
    ],
    [
      'the SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE product reason',
      {
        domain: 'product.product.v1',
        reason: 'SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE',
      },
      'service-unavailable',
    ],
    [
      'the SHIPPING_PROFILE_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'SHIPPING_PROFILE_NOT_FOUND' },
      'shipping-profile-not-found',
    ],
    [
      'the STORE_DIRECTORY_UNAVAILABLE product reason',
      { domain: 'product.product.v1', reason: 'STORE_DIRECTORY_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the STORE_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'STORE_NOT_FOUND' },
      'store-not-found',
    ],
    [
      'the TAX_CLASS_DIRECTORY_UNAVAILABLE product reason',
      {
        domain: 'product.product.v1',
        reason: 'TAX_CLASS_DIRECTORY_UNAVAILABLE',
      },
      'service-unavailable',
    ],
    [
      'the TAX_CLASS_NOT_FOUND product reason',
      { domain: 'product.product.v1', reason: 'TAX_CLASS_NOT_FOUND' },
      'tax-class-not-found',
    ],
    [
      'the INVALID_STORE store reason',
      { domain: 'store.store.v1', reason: 'INVALID_STORE' },
      'invalid-store',
    ],
    [
      'the INVALID_STORE_QUERY store reason',
      { domain: 'store.store.v1', reason: 'INVALID_STORE_QUERY' },
      'invalid-request',
    ],
    [
      'the STORE_DATABASE_UNAVAILABLE store reason',
      { domain: 'store.store.v1', reason: 'STORE_DATABASE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the STORE_NAME_ALREADY_USED store reason',
      { domain: 'store.store.v1', reason: 'STORE_NAME_ALREADY_USED' },
      'store-name-already-used',
    ],
    [
      'the STORE_NOT_FOUND store reason',
      { domain: 'store.store.v1', reason: 'STORE_NOT_FOUND' },
      'store-not-found',
    ],
    [
      'the USER_DIRECTORY_UNAVAILABLE store reason',
      { domain: 'store.store.v1', reason: 'USER_DIRECTORY_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the USER_NOT_FOUND store reason',
      { domain: 'store.store.v1', reason: 'USER_NOT_FOUND' },
      'user-not-found',
    ],
    [
      'an unknown store reason',
      { domain: 'store.store.v1', reason: 'STORE_ARCHIVED' },
      undefined,
    ],
    [
      'a store reason that is an object prototype key',
      { domain: 'store.store.v1', reason: 'constructor' },
      undefined,
    ],
    [
      'the ACCESS_FORBIDDEN user reason',
      { domain: 'auth.user.v1', reason: 'ACCESS_FORBIDDEN' },
      'forbidden',
    ],
    [
      'the ACCESS_TOKEN_STORE_UNAVAILABLE user reason',
      { domain: 'auth.user.v1', reason: 'ACCESS_TOKEN_STORE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the ATTEMPT_STORE_UNAVAILABLE user reason',
      { domain: 'auth.user.v1', reason: 'ATTEMPT_STORE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the AUTHENTICATION_FAILED user reason',
      { domain: 'auth.user.v1', reason: 'AUTHENTICATION_FAILED' },
      'authentication-failed',
    ],
    [
      'the EMAIL_ALREADY_VERIFIED user reason',
      { domain: 'auth.user.v1', reason: 'EMAIL_ALREADY_VERIFIED' },
      undefined,
    ],
    [
      'the EMAIL_NOT_VERIFIED user reason',
      { domain: 'auth.user.v1', reason: 'EMAIL_NOT_VERIFIED' },
      'email-not-verified',
    ],
    [
      'the INVALID_ACCESS_TOKEN user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_ACCESS_TOKEN' },
      'authentication-required',
    ],
    [
      'the INVALID_EMAIL_VERIFICATION_TOKEN user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_EMAIL_VERIFICATION_TOKEN' },
      'invalid-verification-token',
    ],
    [
      'the INVALID_ID_TOKEN user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_ID_TOKEN' },
      'invalid-id-token',
    ],
    [
      'the INVALID_PASSWORD_RESET_TOKEN user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_PASSWORD_RESET_TOKEN' },
      'invalid-password-reset-token',
    ],
    [
      'the INVALID_USER user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_USER' },
      'invalid-user',
    ],
    [
      'the INVALID_USER_IDS user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_USER_IDS' },
      undefined,
    ],
    [
      'the INVALID_USER_QUERY user reason',
      { domain: 'auth.user.v1', reason: 'INVALID_USER_QUERY' },
      'invalid-request',
    ],
    [
      'the OAUTH_IDENTITY_ALREADY_USED user reason',
      { domain: 'auth.user.v1', reason: 'OAUTH_IDENTITY_ALREADY_USED' },
      'oauth-identity-already-used',
    ],
    [
      'the OAUTH_ISSUER_ALREADY_LINKED user reason',
      { domain: 'auth.user.v1', reason: 'OAUTH_ISSUER_ALREADY_LINKED' },
      undefined,
    ],
    [
      'the OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE user reason',
      {
        domain: 'auth.user.v1',
        reason: 'OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE',
      },
      'service-unavailable',
    ],
    [
      'the OAUTH_NONCE_STORE_UNAVAILABLE user reason',
      { domain: 'auth.user.v1', reason: 'OAUTH_NONCE_STORE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the TOO_MANY_ATTEMPTS user reason',
      { domain: 'auth.user.v1', reason: 'TOO_MANY_ATTEMPTS' },
      'too-many-attempts',
    ],
    [
      'the USER_EMAIL_ALREADY_USED user reason',
      { domain: 'auth.user.v1', reason: 'USER_EMAIL_ALREADY_USED' },
      'email-already-used',
    ],
    [
      'the USER_NOT_FOUND user reason',
      { domain: 'auth.user.v1', reason: 'USER_NOT_FOUND' },
      undefined,
    ],
    [
      'the INVALID_TAX_CLASS tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAX_CLASS' },
      'invalid-request',
    ],
    [
      'the INVALID_TAX_QUERY tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAX_QUERY' },
      'invalid-request',
    ],
    [
      'the STORE_DIRECTORY_UNAVAILABLE tax reason',
      { domain: 'tax.tax.v1', reason: 'STORE_DIRECTORY_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the STORE_NOT_FOUND tax reason',
      { domain: 'tax.tax.v1', reason: 'STORE_NOT_FOUND' },
      'store-not-found',
    ],
    [
      'the TAX_CLASS_IN_USE tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_CLASS_IN_USE' },
      'tax-class-in-use',
    ],
    [
      'the TAX_CLASS_NAME_ALREADY_USED tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_CLASS_NAME_ALREADY_USED' },
      'tax-class-name-already-used',
    ],
    [
      'the TAX_CLASS_NOT_FOUND tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_CLASS_NOT_FOUND' },
      'tax-class-not-found',
    ],
    [
      'the TAX_DATABASE_UNAVAILABLE tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_DATABASE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the INVALID_TAX tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAX' },
      'invalid-request',
    ],
    [
      'the INVALID_TAXABLE_ORDER tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAXABLE_ORDER' },
      undefined,
    ],
    [
      'the INVALID_TAX_REQUIREMENT tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAX_REQUIREMENT' },
      'invalid-request',
    ],
    [
      'the INVALID_TAX_RULE tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAX_RULE' },
      'invalid-request',
    ],
    [
      'the INVALID_TAX_ZONE tax reason',
      { domain: 'tax.tax.v1', reason: 'INVALID_TAX_ZONE' },
      'invalid-request',
    ],
    [
      'the TAX_CURRENCY_MISMATCH tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_CURRENCY_MISMATCH' },
      undefined,
    ],
    [
      'the TAX_IN_USE tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_IN_USE' },
      'tax-in-use',
    ],
    [
      'the TAX_NOT_FOUND tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_NOT_FOUND' },
      'tax-not-found',
    ],
    [
      'the TAX_RELATION_CYCLE tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_RELATION_CYCLE' },
      'tax-relation-cycle',
    ],
    [
      'the TAX_REQUIREMENT_IN_USE tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_REQUIREMENT_IN_USE' },
      'tax-requirement-in-use',
    ],
    [
      'the TAX_REQUIREMENT_NOT_FOUND tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_REQUIREMENT_NOT_FOUND' },
      'tax-requirement-not-found',
    ],
    [
      'the TAX_RULE_NOT_FOUND tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_RULE_NOT_FOUND' },
      'tax-rule-not-found',
    ],
    [
      'the TAX_RULE_RANK_ALREADY_USED tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_RULE_RANK_ALREADY_USED' },
      'tax-rule-rank-already-used',
    ],
    [
      'the TAX_ZONE_IN_USE tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_ZONE_IN_USE' },
      'tax-zone-in-use',
    ],
    [
      'the TAX_ZONE_NOT_FOUND tax reason',
      { domain: 'tax.tax.v1', reason: 'TAX_ZONE_NOT_FOUND' },
      'tax-zone-not-found',
    ],
    [
      'the CART_ALREADY_COMPLETED cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_ALREADY_COMPLETED' },
      'cart-already-completed',
    ],
    [
      'the CART_ALREADY_OPEN cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_ALREADY_OPEN' },
      'cart-already-open',
    ],
    [
      'the CART_AMOUNT_CHANGED cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_AMOUNT_CHANGED' },
      undefined,
    ],
    [
      'the CART_CHANGED cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_CHANGED' },
      'cart-changed',
    ],
    [
      'the CART_COUNTRY_CHANGED cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_COUNTRY_CHANGED' },
      'cart-country-changed',
    ],
    [
      'the CART_COUNTRY_MISMATCH cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_COUNTRY_MISMATCH' },
      'cart-country-mismatch',
    ],
    [
      'the CART_DATABASE_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_DATABASE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the CART_ITEM_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_ITEM_NOT_FOUND' },
      'cart-item-not-found',
    ],
    [
      'the CART_LIMIT_REACHED cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_LIMIT_REACHED' },
      'cart-limit-reached',
    ],
    [
      'the CART_NOT_COMPLETABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_NOT_COMPLETABLE' },
      undefined,
    ],
    [
      'the CART_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_NOT_FOUND' },
      'cart-not-found',
    ],
    [
      'the CART_SHIPPING_METHOD_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'CART_SHIPPING_METHOD_NOT_FOUND' },
      'cart-shipping-method-not-found',
    ],
    [
      'the COUNTRY_NOT_SERVED cart reason',
      { domain: 'cart.cart.v1', reason: 'COUNTRY_NOT_SERVED' },
      'country-not-served',
    ],
    [
      'the FULFILLMENT_SERVICE_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'FULFILLMENT_SERVICE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the INVALID_CART cart reason',
      { domain: 'cart.cart.v1', reason: 'INVALID_CART' },
      'invalid-request',
    ],
    [
      'the INVALID_CART_QUERY cart reason',
      { domain: 'cart.cart.v1', reason: 'INVALID_CART_QUERY' },
      'invalid-request',
    ],
    [
      'the PRICE_SERVICE_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'PRICE_SERVICE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the PRODUCT_SERVICE_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'PRODUCT_SERVICE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the PRODUCT_VARIANT_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'PRODUCT_VARIANT_NOT_FOUND' },
      'product-variant-not-found',
    ],
    [
      'the PRODUCT_VARIANT_NOT_PRICED cart reason',
      { domain: 'cart.cart.v1', reason: 'PRODUCT_VARIANT_NOT_PRICED' },
      'product-variant-not-priced',
    ],
    [
      'the PRODUCT_VARIANT_NOT_SHIPPABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'PRODUCT_VARIANT_NOT_SHIPPABLE' },
      'product-variant-not-shippable',
    ],
    [
      'the SHIPPING_OPTION_NOT_AVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'SHIPPING_OPTION_NOT_AVAILABLE' },
      'shipping-option-not-available',
    ],
    [
      'the SHIPPING_OPTION_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'SHIPPING_OPTION_NOT_FOUND' },
      'shipping-option-not-found',
    ],
    [
      'the STORE_DIRECTORY_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'STORE_DIRECTORY_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the STORE_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'STORE_NOT_FOUND' },
      'store-not-found',
    ],
    [
      'the TAX_SERVICE_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'TAX_SERVICE_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the USER_DIRECTORY_UNAVAILABLE cart reason',
      { domain: 'cart.cart.v1', reason: 'USER_DIRECTORY_UNAVAILABLE' },
      'service-unavailable',
    ],
    [
      'the USER_NOT_FOUND cart reason',
      { domain: 'cart.cart.v1', reason: 'USER_NOT_FOUND' },
      'authentication-required',
    ],
    [
      'an unknown domain',
      { domain: 'catalog.product.v1', reason: 'STORE_NOT_FOUND' },
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      detailsFixture: GrpcErrorDetails,
      expected: ProblemCode | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findGrpcProblemCode(detailsFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

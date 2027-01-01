import { type Buffer } from 'node:buffer';

import { Metadata, type ServiceError, status } from '@grpc/grpc-js';
import {
  buildGrpcErrorMetadata,
  type GrpcErrorDetails,
} from '@pimiento/backend-grpc';

function buildServiceError(
  code: status,
  details: string,
  errorDetails?: GrpcErrorDetails,
): ServiceError {
  const metadata: Metadata = new Metadata();

  if (errorDetails !== undefined) {
    const values: Record<string, Buffer> = buildGrpcErrorMetadata(
      code,
      details,
      errorDetails,
    );

    for (const [key, value] of Object.entries(values)) {
      metadata.set(key, value);
    }
  }

  return Object.assign(
    new Error(`${code.toString()} ${status[code]}: ${details}`),
    { code, details, metadata },
  );
}

export class GrpcServiceErrorFixtures {
  public static get withFulfillmentSetNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'fulfillment set not found', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'FULFILLMENT_SET_NOT_FOUND',
    });
  }

  public static get withInvalidFulfillmentQuery(): ServiceError {
    return buildServiceError(
      status.INVALID_ARGUMENT,
      'invalid fulfillment search query',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'INVALID_FULFILLMENT_QUERY',
      },
    );
  }

  public static get withInvalidProductQuery(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid product query', {
      domain: 'product.product.v1',
      reason: 'INVALID_PRODUCT_QUERY',
    });
  }

  public static get withInvalidProductVariantOptions(): ServiceError {
    return buildServiceError(
      status.FAILED_PRECONDITION,
      'invalid product variant options',
      {
        domain: 'product.product.v1',
        reason: 'INVALID_PRODUCT_VARIANT_OPTIONS',
      },
    );
  }

  public static get withProductCategoryHasChildren(): ServiceError {
    return buildServiceError(
      status.FAILED_PRECONDITION,
      'product category has children',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_CATEGORY_HAS_CHILDREN',
      },
    );
  }

  public static get withProductCategoryNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product category not found', {
      domain: 'product.product.v1',
      reason: 'PRODUCT_CATEGORY_NOT_FOUND',
    });
  }

  public static get withProductHandleAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'product handle already used',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_HANDLE_ALREADY_USED',
      },
    );
  }

  public static get withProductNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product not found', {
      domain: 'product.product.v1',
      reason: 'PRODUCT_NOT_FOUND',
    });
  }

  public static get withProductOptionInUse(): ServiceError {
    return buildServiceError(
      status.FAILED_PRECONDITION,
      'product option in use',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_OPTION_IN_USE',
      },
    );
  }

  public static get withProductOptionNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product option not found', {
      domain: 'product.product.v1',
      reason: 'PRODUCT_OPTION_NOT_FOUND',
    });
  }

  public static get withProductStoreNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'store not found', {
      domain: 'product.product.v1',
      reason: 'STORE_NOT_FOUND',
    });
  }

  public static get withProductTagNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product tag not found', {
      domain: 'product.product.v1',
      reason: 'PRODUCT_TAG_NOT_FOUND',
    });
  }

  public static get withProductTagValueAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'product tag value already used',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_TAG_VALUE_ALREADY_USED',
      },
    );
  }

  public static get withProductTypeNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product type not found', {
      domain: 'product.product.v1',
      reason: 'PRODUCT_TYPE_NOT_FOUND',
    });
  }

  public static get withProductTypeValueAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'product type value already used',
      {
        domain: 'product.product.v1',
        reason: 'PRODUCT_TYPE_VALUE_ALREADY_USED',
      },
    );
  }

  public static get withProductVariantNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product variant not found', {
      domain: 'product.product.v1',
      reason: 'PRODUCT_VARIANT_NOT_FOUND',
    });
  }

  public static get withServiceZoneNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'service zone not found', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'SERVICE_ZONE_NOT_FOUND',
    });
  }

  public static get withShippingProfileNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'shipping profile not found', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'SHIPPING_PROFILE_NOT_FOUND',
    });
  }

  public static get withStockLocationNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'stock location not found', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'STOCK_LOCATION_NOT_FOUND',
    });
  }

  public static get withStockLocationInUse(): ServiceError {
    return buildServiceError(
      status.FAILED_PRECONDITION,
      'stock location in use',
      {
        domain: 'fulfillment.fulfillment.v1',
        reason: 'STOCK_LOCATION_IN_USE',
      },
    );
  }

  public static get withShippingOptionNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'shipping option not found', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'SHIPPING_OPTION_NOT_FOUND',
    });
  }

  public static get withPriceServiceUnavailable(): ServiceError {
    return buildServiceError(status.UNAVAILABLE, 'price service unavailable', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'PRICE_SERVICE_UNAVAILABLE',
    });
  }

  public static get withCurrencyInUse(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'currency in use', {
      domain: 'price.currency.v1',
      reason: 'CURRENCY_IN_USE',
    });
  }

  public static get withCurrencyCodeAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'currency code already used',
      {
        domain: 'price.currency.v1',
        reason: 'CURRENCY_CODE_ALREADY_USED',
      },
    );
  }

  public static get withCurrencySymbolAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'currency symbol already used',
      {
        domain: 'price.currency.v1',
        reason: 'CURRENCY_SYMBOL_ALREADY_USED',
      },
    );
  }

  public static get withPriceDatabaseUnavailable(): ServiceError {
    return buildServiceError(status.UNAVAILABLE, 'price database unavailable', {
      domain: 'price.currency.v1',
      reason: 'PRICE_DATABASE_UNAVAILABLE',
    });
  }

  public static get withPriceRegionNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'price region not found', {
      domain: 'price.currency.v1',
      reason: 'PRICE_REGION_NOT_FOUND',
    });
  }

  public static get withInvalidPriceRegion(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid price region', {
      domain: 'price.currency.v1',
      reason: 'INVALID_PRICE_REGION',
    });
  }

  public static get withPriceStoreNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'store not found', {
      domain: 'price.currency.v1',
      reason: 'STORE_NOT_FOUND',
    });
  }

  public static get withGeoZoneNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'geo zone not found', {
      domain: 'fulfillment.fulfillment.v1',
      reason: 'GEO_ZONE_NOT_FOUND',
    });
  }

  public static get withAccessForbidden(): ServiceError {
    return buildServiceError(status.PERMISSION_DENIED, 'access forbidden', {
      domain: 'auth.user.v1',
      reason: 'ACCESS_FORBIDDEN',
    });
  }

  public static get withAccessTokenStoreUnavailable(): ServiceError {
    return buildServiceError(
      status.UNAVAILABLE,
      'access token store unavailable',
      {
        domain: 'auth.user.v1',
        reason: 'ACCESS_TOKEN_STORE_UNAVAILABLE',
      },
    );
  }

  public static get withInvalidUserQuery(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid user query', {
      domain: 'auth.user.v1',
      reason: 'INVALID_USER_QUERY',
    });
  }

  public static get withAttemptStoreUnavailable(): ServiceError {
    return buildServiceError(status.UNAVAILABLE, 'attempt store unavailable', {
      domain: 'auth.user.v1',
      reason: 'ATTEMPT_STORE_UNAVAILABLE',
    });
  }

  public static get withAuthenticationFailed(): ServiceError {
    return buildServiceError(status.UNAUTHENTICATED, 'authentication failed', {
      domain: 'auth.user.v1',
      reason: 'AUTHENTICATION_FAILED',
    });
  }

  public static get withDeadlineExceeded(): ServiceError {
    return buildServiceError(status.DEADLINE_EXCEEDED, 'Deadline exceeded');
  }

  public static get withEmailNotVerified(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'email not verified', {
      domain: 'auth.user.v1',
      reason: 'EMAIL_NOT_VERIFIED',
    });
  }

  public static get withInternal(): ServiceError {
    return buildServiceError(status.INTERNAL, 'internal error');
  }

  public static get withInvalidAccessToken(): ServiceError {
    return buildServiceError(status.UNAUTHENTICATED, 'invalid access token', {
      domain: 'auth.user.v1',
      reason: 'INVALID_ACCESS_TOKEN',
    });
  }

  public static get withInvalidEmailVerificationToken(): ServiceError {
    return buildServiceError(
      status.INVALID_ARGUMENT,
      'invalid email verification token',
      {
        domain: 'auth.user.v1',
        reason: 'INVALID_EMAIL_VERIFICATION_TOKEN',
      },
    );
  }

  public static get withInvalidIdToken(): ServiceError {
    return buildServiceError(status.UNAUTHENTICATED, 'invalid id token', {
      domain: 'auth.user.v1',
      reason: 'INVALID_ID_TOKEN',
    });
  }

  public static get withInvalidPasswordResetToken(): ServiceError {
    return buildServiceError(
      status.INVALID_ARGUMENT,
      'invalid password reset token',
      {
        domain: 'auth.user.v1',
        reason: 'INVALID_PASSWORD_RESET_TOKEN',
      },
    );
  }

  public static get withInvalidStore(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid store', {
      domain: 'store.store.v1',
      reason: 'INVALID_STORE',
    });
  }

  public static get withInvalidStoreQuery(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid store query', {
      domain: 'store.store.v1',
      reason: 'INVALID_STORE_QUERY',
    });
  }

  public static get withInvalidUser(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid user', {
      domain: 'auth.user.v1',
      reason: 'INVALID_USER',
    });
  }

  public static get withOAuthIdentityAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'oauth identity already used',
      {
        domain: 'auth.user.v1',
        reason: 'OAUTH_IDENTITY_ALREADY_USED',
      },
    );
  }

  public static get withOAuthKeySetRefreshStoreUnavailable(): ServiceError {
    return buildServiceError(
      status.UNAVAILABLE,
      'oauth key set refresh store unavailable',
      {
        domain: 'auth.user.v1',
        reason: 'OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE',
      },
    );
  }

  public static get withOAuthNonceStoreUnavailable(): ServiceError {
    return buildServiceError(
      status.UNAVAILABLE,
      'oauth nonce store unavailable',
      {
        domain: 'auth.user.v1',
        reason: 'OAUTH_NONCE_STORE_UNAVAILABLE',
      },
    );
  }

  public static get withStoreDatabaseUnavailable(): ServiceError {
    return buildServiceError(status.UNAVAILABLE, 'store database unavailable', {
      domain: 'store.store.v1',
      reason: 'STORE_DATABASE_UNAVAILABLE',
    });
  }

  public static get withStoreDatabaseUnavailableAndRetryDelay(): ServiceError {
    return buildServiceError(status.UNAVAILABLE, 'store database unavailable', {
      domain: 'store.store.v1',
      reason: 'STORE_DATABASE_UNAVAILABLE',
      retryAfterSeconds: 30,
    });
  }

  public static get withStoreNameAlreadyUsed(): ServiceError {
    return buildServiceError(status.ALREADY_EXISTS, 'store name already used', {
      domain: 'store.store.v1',
      reason: 'STORE_NAME_ALREADY_USED',
    });
  }

  public static get withStoreNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'store not found', {
      domain: 'store.store.v1',
      reason: 'STORE_NOT_FOUND',
    });
  }

  public static get withInvalidTaxQuery(): ServiceError {
    return buildServiceError(status.INVALID_ARGUMENT, 'invalid tax query', {
      domain: 'tax.tax.v1',
      reason: 'INVALID_TAX_QUERY',
    });
  }

  public static get withTaxClassInUse(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'tax class in use', {
      domain: 'tax.tax.v1',
      reason: 'TAX_CLASS_IN_USE',
    });
  }

  public static get withTaxClassNameAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'tax class name already used',
      {
        domain: 'tax.tax.v1',
        reason: 'TAX_CLASS_NAME_ALREADY_USED',
      },
    );
  }

  public static get withTaxClassNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'tax class not found', {
      domain: 'tax.tax.v1',
      reason: 'TAX_CLASS_NOT_FOUND',
    });
  }

  public static get withTaxInUse(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'tax in use', {
      domain: 'tax.tax.v1',
      reason: 'TAX_IN_USE',
    });
  }

  public static get withTaxNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'tax not found', {
      domain: 'tax.tax.v1',
      reason: 'TAX_NOT_FOUND',
    });
  }

  public static get withTaxRelationCycle(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'tax relation cycle', {
      domain: 'tax.tax.v1',
      reason: 'TAX_RELATION_CYCLE',
    });
  }

  public static get withTaxRequirementNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'tax requirement not found', {
      domain: 'tax.tax.v1',
      reason: 'TAX_REQUIREMENT_NOT_FOUND',
    });
  }

  public static get withTaxRuleNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'tax rule not found', {
      domain: 'tax.tax.v1',
      reason: 'TAX_RULE_NOT_FOUND',
    });
  }

  public static get withTaxRuleRankAlreadyUsed(): ServiceError {
    return buildServiceError(
      status.ALREADY_EXISTS,
      'tax rule rank already used',
      {
        domain: 'tax.tax.v1',
        reason: 'TAX_RULE_RANK_ALREADY_USED',
      },
    );
  }

  public static get withTaxStoreNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'store not found', {
      domain: 'tax.tax.v1',
      reason: 'STORE_NOT_FOUND',
    });
  }

  public static get withTaxZoneInUse(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'tax zone in use', {
      domain: 'tax.tax.v1',
      reason: 'TAX_ZONE_IN_USE',
    });
  }

  public static get withTaxZoneNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'tax zone not found', {
      domain: 'tax.tax.v1',
      reason: 'TAX_ZONE_NOT_FOUND',
    });
  }

  public static get withTooManyAttempts(): ServiceError {
    return buildServiceError(status.RESOURCE_EXHAUSTED, 'too many attempts', {
      domain: 'auth.user.v1',
      reason: 'TOO_MANY_ATTEMPTS',
      retryAfterSeconds: 91,
    });
  }

  public static get withUnavailable(): ServiceError {
    return buildServiceError(
      status.UNAVAILABLE,
      'No connection established. Last error: connect ECONNREFUSED 127.0.0.1:50054',
    );
  }

  public static get withUnknownDomain(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'product not found', {
      domain: 'catalog.product.v1',
      reason: 'PRODUCT_NOT_FOUND',
    });
  }

  public static get withUnknownStoreReason(): ServiceError {
    return buildServiceError(status.FAILED_PRECONDITION, 'store archived', {
      domain: 'store.store.v1',
      reason: 'STORE_ARCHIVED',
    });
  }

  public static get withUserEmailAlreadyUsed(): ServiceError {
    return buildServiceError(status.ALREADY_EXISTS, 'email already used', {
      domain: 'auth.user.v1',
      reason: 'USER_EMAIL_ALREADY_USED',
    });
  }

  public static get withStoreUserDirectoryUnavailable(): ServiceError {
    return buildServiceError(status.UNAVAILABLE, 'user directory unavailable', {
      domain: 'store.store.v1',
      reason: 'USER_DIRECTORY_UNAVAILABLE',
    });
  }

  public static get withStoreUserNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'user not found', {
      domain: 'store.store.v1',
      reason: 'USER_NOT_FOUND',
    });
  }

  public static get withUserNotFound(): ServiceError {
    return buildServiceError(status.NOT_FOUND, 'user not found', {
      domain: 'auth.user.v1',
      reason: 'USER_NOT_FOUND',
    });
  }
}

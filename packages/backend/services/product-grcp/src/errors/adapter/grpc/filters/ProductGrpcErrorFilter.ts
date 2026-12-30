import 'reflect-metadata';

import {
  CatchError,
  type ErrorFilter,
  GrpcError,
  GrpcStatusCode,
  InternalGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import {
  CurrencyNotFoundError,
  IndexedProductPersistenceUnavailableError,
  PriceInvalidError,
  PriceServiceUnavailableError,
  ProductCategoryHandleAlreadyUsedError,
  ProductCategoryHasChildrenError,
  ProductCategoryNotFoundError,
  ProductCategoryParentInvalidError,
  ProductCategoryPersistenceUnavailableError,
  ProductFindQueryInvalidError,
  ProductHandleAlreadyUsedError,
  ProductImageNotFoundError,
  ProductInvalidError,
  ProductNotFoundError,
  ProductOptionInUseError,
  ProductOptionNotFoundError,
  ProductOptionPersistenceUnavailableError,
  ProductPersistenceUnavailableError,
  ProductTagNotFoundError,
  ProductTagPersistenceUnavailableError,
  ProductTagValueAlreadyUsedError,
  ProductTypeNotFoundError,
  ProductTypePersistenceUnavailableError,
  ProductTypeValueAlreadyUsedError,
  ProductVariantCodeAlreadyUsedError,
  ProductVariantNotFoundError,
  ProductVariantOptionsAlreadyUsedError,
  ProductVariantOptionsInvalidError,
  ProductVariantPersistenceUnavailableError,
  ShippingProfileDirectoryUnavailableError,
  ShippingProfileEntityRefPersistenceUnavailableError,
  ShippingProfileNotFoundError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
  TaxClassDirectoryUnavailableError,
  TaxClassEntityRefPersistenceUnavailableError,
  TaxClassNotFoundError,
} from '@pimiento/backend-product-application';
import {
  productErrorDomain,
  ProductErrorReason,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

interface ReasonedFailure {
  code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>;
  details: string;
  errorType: { is(value: unknown): boolean };
  reason: ProductErrorReason;
}

const REASONED_FAILURES: readonly ReasonedFailure[] = [
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'store not found',
    errorType: StoreNotFoundError,
    reason: ProductErrorReason.STORE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product not found',
    errorType: ProductNotFoundError,
    reason: ProductErrorReason.PRODUCT_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product image not found',
    errorType: ProductImageNotFoundError,
    reason: ProductErrorReason.PRODUCT_IMAGE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product variant not found',
    errorType: ProductVariantNotFoundError,
    reason: ProductErrorReason.PRODUCT_VARIANT_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product option not found',
    errorType: ProductOptionNotFoundError,
    reason: ProductErrorReason.PRODUCT_OPTION_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product category not found',
    errorType: ProductCategoryNotFoundError,
    reason: ProductErrorReason.PRODUCT_CATEGORY_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product tag not found',
    errorType: ProductTagNotFoundError,
    reason: ProductErrorReason.PRODUCT_TAG_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product type not found',
    errorType: ProductTypeNotFoundError,
    reason: ProductErrorReason.PRODUCT_TYPE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'shipping profile not found',
    errorType: ShippingProfileNotFoundError,
    reason: ProductErrorReason.SHIPPING_PROFILE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'tax class not found',
    errorType: TaxClassNotFoundError,
    reason: ProductErrorReason.TAX_CLASS_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'currency not found',
    errorType: CurrencyNotFoundError,
    reason: ProductErrorReason.CURRENCY_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid product',
    errorType: ProductInvalidError,
    reason: ProductErrorReason.INVALID_PRODUCT,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid product find query',
    errorType: ProductFindQueryInvalidError,
    reason: ProductErrorReason.INVALID_PRODUCT_QUERY,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid product variant options',
    errorType: ProductVariantOptionsInvalidError,
    reason: ProductErrorReason.INVALID_PRODUCT_VARIANT_OPTIONS,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid price',
    errorType: PriceInvalidError,
    reason: ProductErrorReason.INVALID_PRICE,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'product handle already used',
    errorType: ProductHandleAlreadyUsedError,
    reason: ProductErrorReason.PRODUCT_HANDLE_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'product variant code already used',
    errorType: ProductVariantCodeAlreadyUsedError,
    reason: ProductErrorReason.PRODUCT_VARIANT_CODE_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'product variant options already used',
    errorType: ProductVariantOptionsAlreadyUsedError,
    reason: ProductErrorReason.PRODUCT_VARIANT_OPTIONS_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'product category handle already used',
    errorType: ProductCategoryHandleAlreadyUsedError,
    reason: ProductErrorReason.PRODUCT_CATEGORY_HANDLE_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'product tag value already used',
    errorType: ProductTagValueAlreadyUsedError,
    reason: ProductErrorReason.PRODUCT_TAG_VALUE_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'product type value already used',
    errorType: ProductTypeValueAlreadyUsedError,
    reason: ProductErrorReason.PRODUCT_TYPE_VALUE_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'product option in use',
    errorType: ProductOptionInUseError,
    reason: ProductErrorReason.PRODUCT_OPTION_IN_USE,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'product category has children',
    errorType: ProductCategoryHasChildrenError,
    reason: ProductErrorReason.PRODUCT_CATEGORY_HAS_CHILDREN,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'invalid product category parent',
    errorType: ProductCategoryParentInvalidError,
    reason: ProductErrorReason.INVALID_PRODUCT_CATEGORY_PARENT,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'store directory unavailable',
    errorType: StoreDirectoryUnavailableError,
    reason: ProductErrorReason.STORE_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'shipping profile directory unavailable',
    errorType: ShippingProfileDirectoryUnavailableError,
    reason: ProductErrorReason.SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'tax class directory unavailable',
    errorType: TaxClassDirectoryUnavailableError,
    reason: ProductErrorReason.TAX_CLASS_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'price service unavailable',
    errorType: PriceServiceUnavailableError,
    reason: ProductErrorReason.PRICE_SERVICE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ProductPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ProductVariantPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ProductOptionPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ProductCategoryPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ProductTagPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ProductTypePersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: ShippingProfileEntityRefPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: TaxClassEntityRefPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product database unavailable',
    errorType: StoreEntityRefPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product index unavailable',
    errorType: IndexedProductPersistenceUnavailableError,
    reason: ProductErrorReason.PRODUCT_INDEX_UNAVAILABLE,
  },
];

@CatchError()
export class ProductGrpcErrorFilter implements ErrorFilter {
  readonly #logger: Logger;

  constructor(
    @inject(loggerServiceIdentifier)
    logger: Logger,
  ) {
    this.#logger = logger;
  }

  public catch(error: unknown): never {
    throw this.#toGrpcError(error);
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #toGrpcError(error: unknown): GrpcError {
    const failure: ReasonedFailure | undefined = REASONED_FAILURES.find(
      (reasonedFailure: ReasonedFailure): boolean =>
        reasonedFailure.errorType.is(error),
    );

    if (failure !== undefined) {
      return new GrpcError(
        failure.code,
        failure.details,
        undefined,
        buildGrpcErrorMetadata(failure.code, failure.details, {
          domain: productErrorDomain,
          reason: failure.reason,
        }),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}

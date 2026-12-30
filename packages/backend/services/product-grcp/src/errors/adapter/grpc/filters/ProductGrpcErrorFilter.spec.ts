import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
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
import { ProductErrorReason } from '@pimiento/backend-product-grpc';

import { ProductGrpcErrorFilter } from './ProductGrpcErrorFilter.js';

describe(ProductGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let productGrpcErrorFilter: ProductGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    productGrpcErrorFilter = new ProductGrpcErrorFilter(
      loggerMock as unknown as Logger,
    );
  });

  describe('.catch', () => {
    describe.each<
      [
        string,
        Error,
        Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        string,
        ProductErrorReason,
      ]
    >([
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        ProductErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a ProductNotFoundError',
        new ProductNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product not found',
        ProductErrorReason.PRODUCT_NOT_FOUND,
      ],
      [
        'a ProductImageNotFoundError',
        new ProductImageNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product image not found',
        ProductErrorReason.PRODUCT_IMAGE_NOT_FOUND,
      ],
      [
        'a ProductVariantNotFoundError',
        new ProductVariantNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product variant not found',
        ProductErrorReason.PRODUCT_VARIANT_NOT_FOUND,
      ],
      [
        'a ProductOptionNotFoundError',
        new ProductOptionNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product option not found',
        ProductErrorReason.PRODUCT_OPTION_NOT_FOUND,
      ],
      [
        'a ProductCategoryNotFoundError',
        new ProductCategoryNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product category not found',
        ProductErrorReason.PRODUCT_CATEGORY_NOT_FOUND,
      ],
      [
        'a ProductTagNotFoundError',
        new ProductTagNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product tag not found',
        ProductErrorReason.PRODUCT_TAG_NOT_FOUND,
      ],
      [
        'a ProductTypeNotFoundError',
        new ProductTypeNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'product type not found',
        ProductErrorReason.PRODUCT_TYPE_NOT_FOUND,
      ],
      [
        'a ShippingProfileNotFoundError',
        new ShippingProfileNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'shipping profile not found',
        ProductErrorReason.SHIPPING_PROFILE_NOT_FOUND,
      ],
      [
        'a TaxClassNotFoundError',
        new TaxClassNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'tax class not found',
        ProductErrorReason.TAX_CLASS_NOT_FOUND,
      ],
      [
        'a CurrencyNotFoundError',
        new CurrencyNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'currency not found',
        ProductErrorReason.CURRENCY_NOT_FOUND,
      ],
      [
        'a ProductInvalidError',
        new ProductInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid product',
        ProductErrorReason.INVALID_PRODUCT,
      ],
      [
        'a ProductFindQueryInvalidError',
        new ProductFindQueryInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid product find query',
        ProductErrorReason.INVALID_PRODUCT_QUERY,
      ],
      [
        'a ProductVariantOptionsInvalidError',
        new ProductVariantOptionsInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid product variant options',
        ProductErrorReason.INVALID_PRODUCT_VARIANT_OPTIONS,
      ],
      [
        'a PriceInvalidError',
        new PriceInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid price',
        ProductErrorReason.INVALID_PRICE,
      ],
      [
        'a ProductHandleAlreadyUsedError',
        new ProductHandleAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'product handle already used',
        ProductErrorReason.PRODUCT_HANDLE_ALREADY_USED,
      ],
      [
        'a ProductVariantCodeAlreadyUsedError',
        new ProductVariantCodeAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'product variant code already used',
        ProductErrorReason.PRODUCT_VARIANT_CODE_ALREADY_USED,
      ],
      [
        'a ProductVariantOptionsAlreadyUsedError',
        new ProductVariantOptionsAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'product variant options already used',
        ProductErrorReason.PRODUCT_VARIANT_OPTIONS_ALREADY_USED,
      ],
      [
        'a ProductCategoryHandleAlreadyUsedError',
        new ProductCategoryHandleAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'product category handle already used',
        ProductErrorReason.PRODUCT_CATEGORY_HANDLE_ALREADY_USED,
      ],
      [
        'a ProductTagValueAlreadyUsedError',
        new ProductTagValueAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'product tag value already used',
        ProductErrorReason.PRODUCT_TAG_VALUE_ALREADY_USED,
      ],
      [
        'a ProductTypeValueAlreadyUsedError',
        new ProductTypeValueAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'product type value already used',
        ProductErrorReason.PRODUCT_TYPE_VALUE_ALREADY_USED,
      ],
      [
        'a ProductOptionInUseError',
        new ProductOptionInUseError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'product option in use',
        ProductErrorReason.PRODUCT_OPTION_IN_USE,
      ],
      [
        'a ProductCategoryHasChildrenError',
        new ProductCategoryHasChildrenError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'product category has children',
        ProductErrorReason.PRODUCT_CATEGORY_HAS_CHILDREN,
      ],
      [
        'a ProductCategoryParentInvalidError',
        new ProductCategoryParentInvalidError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'invalid product category parent',
        ProductErrorReason.INVALID_PRODUCT_CATEGORY_PARENT,
      ],
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        ProductErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a ShippingProfileDirectoryUnavailableError',
        new ShippingProfileDirectoryUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'shipping profile directory unavailable',
        ProductErrorReason.SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a TaxClassDirectoryUnavailableError',
        new TaxClassDirectoryUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'tax class directory unavailable',
        ProductErrorReason.TAX_CLASS_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a PriceServiceUnavailableError',
        new PriceServiceUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'price service unavailable',
        ProductErrorReason.PRICE_SERVICE_UNAVAILABLE,
      ],
      [
        'a ProductPersistenceUnavailableError',
        new ProductPersistenceUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ProductVariantPersistenceUnavailableError',
        new ProductVariantPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ProductOptionPersistenceUnavailableError',
        new ProductOptionPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ProductCategoryPersistenceUnavailableError',
        new ProductCategoryPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ProductTagPersistenceUnavailableError',
        new ProductTagPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ProductTypePersistenceUnavailableError',
        new ProductTypePersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ShippingProfileEntityRefPersistenceUnavailableError',
        new ShippingProfileEntityRefPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'an IndexedProductPersistenceUnavailableError',
        new IndexedProductPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product index unavailable',
        ProductErrorReason.PRODUCT_INDEX_UNAVAILABLE,
      ],
      [
        'a TaxClassEntityRefPersistenceUnavailableError',
        new TaxClassEntityRefPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'product database unavailable',
        ProductErrorReason.PRODUCT_DATABASE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: ProductErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              productGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not log', () => {
            expect(loggerMock.error).not.toHaveBeenCalled();
          });

          it('should throw a gRPC error with the product error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'product.product.v1',
                reason: expectedReason,
              }),
            });
          });
        });
      },
    );

    describe.each<[string, unknown, string]>([
      [
        'an unexpected Error',
        Object.assign(new Error('boom'), { stack: 'Error: boom\n    at x' }),
        'Unexpected failure: Error: boom\n    at x',
      ],
      ['a thrown string', 'boom', 'Unexpected failure: boom'],
    ])(
      'having %s',
      (_: string, errorFixture: unknown, expectedLogMessage: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              productGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should log the cause', () => {
            expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
              expectedLogMessage,
            );
          });

          it('should throw an internal gRPC error without the cause details', () => {
            expect(result).toBeInstanceOf(InternalGrpcError);
            expect(result).toMatchObject({
              details: 'internal error',
              metadata: undefined,
            });
          });
        });
      },
    );
  });
});

import 'reflect-metadata';

import { callGrpcUnary, type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindManyProductResponse,
  type FindManyProductVariantResponse,
  type Product,
  type ProductFindQuery,
  ProductServiceClient,
  ProductStatus,
  type ProductVariant,
  type ProductVariantFindQuery,
  ProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import { inject, injectable } from 'inversify';

import { findInBatches } from '../../../../batches/application/calculations/findInBatches.js';
import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import { ProductServiceUnavailableError } from '../../../application/models/ProductServiceUnavailableError.js';
import { type ProductCatalogOutputPort } from '../../../application/ports/ProductCatalogOutputPort.js';
import { type CatalogProduct } from '../../../domain/models/CatalogProduct.js';
import { type CatalogProductVariant } from '../../../domain/models/CatalogProductVariant.js';
import {
  PRODUCT_VARIANTS_PER_CALL,
  PRODUCTS_PER_CALL,
} from '../data/productBatchSizes.js';

@injectable()
export class ProductCatalogGrpcAdapter implements ProductCatalogOutputPort {
  readonly #productServiceClient: ProductServiceClient;
  readonly #productVariantServiceClient: ProductVariantServiceClient;

  constructor(
    @inject(ProductServiceClient)
    productServiceClient: ProductServiceClient,
    @inject(ProductVariantServiceClient)
    productVariantServiceClient: ProductVariantServiceClient,
  ) {
    this.#productServiceClient = productServiceClient;
    this.#productVariantServiceClient = productVariantServiceClient;
  }

  public async findProducts(
    ids: readonly string[],
    deadline: Date,
  ): Promise<CatalogProduct[]> {
    return findInBatches(
      ids,
      PRODUCTS_PER_CALL,
      async (batchIds: string[]): Promise<CatalogProduct[]> => {
        const { products }: FindManyProductResponse = await this.#call<
          ProductFindQuery,
          FindManyProductResponse
        >(
          this.#productServiceClient.findMany.bind(this.#productServiceClient),
          { filters: { ids: batchIds, statuses: [], storeIds: [] } },
          deadline,
        );

        return products.map((product: Product): CatalogProduct =>
          this.#toCatalogProduct(product),
        );
      },
    );
  }

  public async findProductVariants(
    ids: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<CatalogProductVariant[]> {
    if (storeIds.length === 0) {
      return [];
    }

    return findInBatches(
      ids,
      PRODUCT_VARIANTS_PER_CALL,
      async (batchIds: string[]): Promise<CatalogProductVariant[]> => {
        const { productVariants }: FindManyProductVariantResponse =
          await this.#call<
            ProductVariantFindQuery,
            FindManyProductVariantResponse
          >(
            this.#productVariantServiceClient.findMany.bind(
              this.#productVariantServiceClient,
            ),
            {
              filters: {
                ids: batchIds,
                productIds: [],
                storeIds: [...storeIds],
              },
            },
            deadline,
          );

        return productVariants.map(
          (productVariant: ProductVariant): CatalogProductVariant =>
            this.#toCatalogProductVariant(productVariant),
        );
      },
    );
  }

  async #call<TRequest, TResponse>(
    method: GrpcUnaryMethod<TRequest, TResponse>,
    request: TRequest,
    deadline: Date,
  ): Promise<TResponse> {
    try {
      return await callGrpcUnary(
        method,
        request,
        calculateRemainingMilliseconds(deadline),
      );
    } catch (error: unknown) {
      throw new ProductServiceUnavailableError(error);
    }
  }

  #toCatalogProduct(product: Product): CatalogProduct {
    return {
      id: product.id,
      isPublished: product.status === ProductStatus.PRODUCT_STATUS_PUBLISHED,
      shippingProfileId: product.shippingProfileId ?? null,
      taxClassId: product.effectiveTaxClass?.taxClassId ?? null,
      thumbnail: product.thumbnail ?? product.images[0]?.url ?? null,
      title: product.title,
    };
  }

  #toCatalogProductVariant(
    productVariant: ProductVariant,
  ): CatalogProductVariant {
    return {
      id: productVariant.id,
      priceSetId: productVariant.priceSetId,
      productId: productVariant.productId,
      sku: productVariant.sku ?? null,
      storeId: productVariant.storeId,
      thumbnail: productVariant.thumbnail ?? null,
      title: productVariant.title,
    };
  }
}

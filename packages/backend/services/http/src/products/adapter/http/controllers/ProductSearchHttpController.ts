import 'reflect-metadata';

import {
  Controller,
  HttpStatusCode,
  Params,
  Post,
  StatusCode,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasParameter,
  OasRequestBody,
  OasResponse,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import { ValidatedBody } from '@inversifyjs/open-api-validation';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type ProductSearch,
  type ProductSearchResult,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';
import {
  type FindManyIndexedProductResponse,
  type IndexedProduct,
  IndexedProductServiceClient,
} from '@pimiento/backend-product-grpc';
import {
  type FindManyStoreResponse,
  type Store,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { productSearchRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  publishedProductSearchBadRequestResponseObject,
  publishedProductSearchServiceUnavailableResponseObject,
  storeNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { findStoreOrThrow } from '../../../../stores/adapter/grpc/calculations/findStoreOrThrow.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../../../../stores/adapter/grpc/data/storeGrpcTimeoutMilliseconds.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import { productSearchResultPageResponseObject } from '../../open-api/data/productResponseObjects.js';
import { buildGrpcIndexedProductFindQuery } from '../calculations/buildGrpcIndexedProductFindQuery.js';
import { buildHttpProductSearchResult } from '../calculations/buildHttpProductSearchResult.js';

const MAXIMUM_REACHABLE_PRODUCTS: number = 10000;
const PRODUCTS_TAG: string = 'products';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores')
export class ProductSearchHttpController {
  readonly #indexedProductServiceClient: IndexedProductServiceClient;
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(IndexedProductServiceClient)
    indexedProductServiceClient: IndexedProductServiceClient,
    @inject(StoreServiceClient) storeServiceClient: StoreServiceClient,
  ) {
    this.#indexedProductServiceClient = indexedProductServiceClient;
    this.#storeServiceClient = storeServiceClient;
  }

  @OasOperationId('searchPublishedProducts')
  @OasSummary(
    'Search the published products of every store by text and price, one page at a time, as anyone',
  )
  @OasTag(PRODUCTS_TAG)
  @OasRequestBody(productSearchRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, productSearchResultPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    publishedProductSearchBadRequestResponseObject,
  )
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    publishedProductSearchServiceUnavailableResponseObject,
  )
  @Post('/products/searches')
  @StatusCode(HttpStatusCode.OK)
  public async searchPublishedProducts(
    @ValidatedBody() productSearch: ProductSearch,
  ): Promise<ProductSearchResultPage> {
    const indexedProducts: IndexedProduct[] = await this.#findIndexedProducts(
      productSearch,
      [],
    );

    return this.#buildPage(
      productSearch,
      indexedProducts,
      await this.#findStoresOf(indexedProducts),
    );
  }

  @OasOperationId('searchPublishedProductsOfStore')
  @OasSummary(
    'Search the published products of a store by text and price, one page at a time, as anyone',
  )
  @OasTag(PRODUCTS_TAG)
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(productSearchRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, productSearchResultPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    publishedProductSearchBadRequestResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    publishedProductSearchServiceUnavailableResponseObject,
  )
  @Post('/:storeId/products/searches')
  @StatusCode(HttpStatusCode.OK)
  public async searchPublishedProductsOfStore(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() productSearch: ProductSearch,
  ): Promise<ProductSearchResultPage> {
    const store: Store = await findStoreOrThrow(
      this.#storeServiceClient,
      storeId,
    );

    return this.#buildPage(
      productSearch,
      await this.#findIndexedProducts(productSearch, [store.id]),
      [store],
    );
  }

  #buildPage(
    { page = DEFAULT_PAGE, pageSize = DEFAULT_PAGE_SIZE }: ProductSearch,
    indexedProducts: readonly IndexedProduct[],
    stores: readonly Store[],
  ): ProductSearchResultPage {
    const storeById: Map<string, Store> = new Map(
      stores.map((store: Store) => [store.id, store]),
    );

    return {
      hasNextPage:
        indexedProducts.length === pageSize &&
        (page + 1) * pageSize <= MAXIMUM_REACHABLE_PRODUCTS,
      items: indexedProducts.flatMap(
        (indexedProduct: IndexedProduct): ProductSearchResult[] => {
          const store: Store | undefined = storeById.get(
            indexedProduct.storeId,
          );

          return store === undefined
            ? []
            : [buildHttpProductSearchResult(indexedProduct, store)];
        },
      ),
      page,
      pageSize,
    };
  }

  async #findIndexedProducts(
    productSearch: ProductSearch,
    storeIds: string[],
  ): Promise<IndexedProduct[]> {
    const response: FindManyIndexedProductResponse = await callGrpcUnary(
      this.#indexedProductServiceClient.findMany.bind(
        this.#indexedProductServiceClient,
      ),
      buildGrpcIndexedProductFindQuery(productSearch, storeIds),
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return response.indexedProducts;
  }

  async #findStoresOf(
    indexedProducts: readonly IndexedProduct[],
  ): Promise<Store[]> {
    const storeIds: Set<string> = new Set(
      indexedProducts.map(
        (indexedProduct: IndexedProduct): string => indexedProduct.storeId,
      ),
    );

    if (storeIds.size === 0) {
      return [];
    }

    const response: FindManyStoreResponse = await callGrpcUnary(
      this.#storeServiceClient.findMany.bind(this.#storeServiceClient),
      { filters: { ids: [...storeIds] } },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return response.stores;
  }
}

import 'reflect-metadata';

import {
  Controller,
  Get,
  HttpStatusCode,
  Params,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasParameter,
  OasResponse,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import { ValidatedQuery } from '@inversifyjs/open-api-validation';
import { DEFAULT_PAGE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type PublishedProduct,
  type PublishedProductPage,
} from '@pimiento/backend-http';
import {
  type FindManyPublishedProductResponse,
  type PublishedProduct as PublishedProductMessage,
  PublishedProductServiceClient,
} from '@pimiento/backend-product-grpc';
import {
  type Store,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import { pageParameterObject } from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  internalServerErrorResponseObject,
  publishedProductListBadRequestResponseObject,
  publishedProductListServiceUnavailableResponseObject,
  storeNotFoundResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { findStoreOrThrow } from '../../../../stores/adapter/grpc/calculations/findStoreOrThrow.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import { productIdsParameterObject } from '../../open-api/data/productParameterObjects.js';
import {
  MAXIMUM_PUBLISHED_PRODUCT_PAGE_SIZE,
  publishedProductPageSizeParameterObject,
} from '../../open-api/data/publishedProductParameterObjects.js';
import { publishedProductPageResponseObject } from '../../open-api/data/publishedProductResponseObjects.js';
import { buildHttpPublishedProduct } from '../calculations/buildHttpPublishedProduct.js';
import { type PublishedProductSearchParameters } from '../models/PublishedProductSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/published-products')
export class PublishedProductHttpController {
  readonly #publishedProductServiceClient: PublishedProductServiceClient;
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(PublishedProductServiceClient)
    publishedProductServiceClient: PublishedProductServiceClient,
    @inject(StoreServiceClient) storeServiceClient: StoreServiceClient,
  ) {
    this.#publishedProductServiceClient = publishedProductServiceClient;
    this.#storeServiceClient = storeServiceClient;
  }

  @OasOperationId('listPublishedProducts')
  @OasSummary(
    'List the published products of a store with their images and options, one page at a time, as anyone',
  )
  @OasTag(PRODUCTS_TAG)
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(publishedProductPageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, publishedProductPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    publishedProductListBadRequestResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    publishedProductListServiceUnavailableResponseObject,
  )
  @Get()
  public async listPublishedProducts(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: PublishedProductSearchParameters,
  ): Promise<PublishedProductPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number =
      parameters.pageSize ?? MAXIMUM_PUBLISHED_PRODUCT_PAGE_SIZE;

    const store: Store = await findStoreOrThrow(
      this.#storeServiceClient,
      storeId,
    );

    const response: FindManyPublishedProductResponse = await callGrpcUnary(
      this.#publishedProductServiceClient.findMany.bind(
        this.#publishedProductServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          storeIds: [store.id],
        },
        pagination: { page, pageSize },
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.publishedProducts.map(
        (publishedProduct: PublishedProductMessage): PublishedProduct =>
          buildHttpPublishedProduct(publishedProduct, store),
      ),
      page,
      pageSize,
    };
  }
}

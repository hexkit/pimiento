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
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type PublishedProductVariantPage } from '@pimiento/backend-http';
import {
  type FindManyPublishedProductVariantResponse,
  PublishedProductServiceClient,
  PublishedProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  internalServerErrorResponseObject,
  productVariantSearchBadRequestResponseObject,
  publishedProductNotFoundResponseObject,
  publishedProductVariantListServiceUnavailableResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { findPublishedProductOrThrow } from '../../grpc/calculations/findPublishedProductOrThrow.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import { productVariantIdsParameterObject } from '../../open-api/data/productParameterObjects.js';
import { publishedProductIdParameterObject } from '../../open-api/data/publishedProductParameterObjects.js';
import { publishedProductVariantPageResponseObject } from '../../open-api/data/publishedProductResponseObjects.js';
import { buildHttpPublishedProductVariant } from '../calculations/buildHttpPublishedProductVariant.js';
import { type ProductVariantSearchParameters } from '../models/ProductVariantSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_ID_PARAMETER: string = 'productId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/published-products/:productId/variants')
export class PublishedProductVariantHttpController {
  readonly #publishedProductServiceClient: PublishedProductServiceClient;
  readonly #publishedProductVariantServiceClient: PublishedProductVariantServiceClient;

  constructor(
    @inject(PublishedProductServiceClient)
    publishedProductServiceClient: PublishedProductServiceClient,
    @inject(PublishedProductVariantServiceClient)
    publishedProductVariantServiceClient: PublishedProductVariantServiceClient,
  ) {
    this.#publishedProductServiceClient = publishedProductServiceClient;
    this.#publishedProductVariantServiceClient =
      publishedProductVariantServiceClient;
  }

  @OasOperationId('listPublishedProductVariants')
  @OasSummary(
    'List the variants of a published product with their current prices, one page at a time, as anyone',
  )
  @OasTag(PRODUCTS_TAG)
  @OasParameter(storeIdParameterObject)
  @OasParameter(publishedProductIdParameterObject)
  @OasParameter(productVariantIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, publishedProductVariantPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productVariantSearchBadRequestResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, publishedProductNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    publishedProductVariantListServiceUnavailableResponseObject,
  )
  @Get()
  public async listPublishedProductVariants(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
    @ValidatedQuery() parameters: ProductVariantSearchParameters,
  ): Promise<PublishedProductVariantPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyPublishedProductVariantResponse =
      await callGrpcUnary(
        this.#publishedProductVariantServiceClient.findMany.bind(
          this.#publishedProductVariantServiceClient,
        ),
        {
          filters: {
            ids: readOneOrManyQueryValues(parameters.ids),
            productIds: [productId],
            storeIds: [storeId],
          },
          pagination: { page, pageSize },
        },
        PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
      );

    if (response.publishedProductVariants.length === 0) {
      await findPublishedProductOrThrow(
        this.#publishedProductServiceClient,
        storeId,
        productId,
      );
    }

    return {
      items: response.publishedProductVariants.map(
        buildHttpPublishedProductVariant,
      ),
      page,
      pageSize,
    };
  }
}

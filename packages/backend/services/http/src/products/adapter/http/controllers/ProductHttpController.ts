import 'reflect-metadata';

import {
  Controller,
  Delete,
  Get,
  HttpStatusCode,
  Params,
  Patch,
  Post,
  StatusCode,
  UseGuard,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasParameter,
  OasRequestBody,
  OasResponse,
  OasSecurity,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import {
  ValidatedBody,
  ValidatedQuery,
} from '@inversifyjs/open-api-validation';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type Product,
  type ProductCreation,
  type ProductPage,
  type ProductUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyProductResponse,
  type FindManyProductResponse,
  type Product as ProductMessage,
  ProductServiceClient,
  type UpdateProductResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  productCreationRequestBodyObject,
  productUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  productBadRequestResponseObject,
  productCreationConflictResponseObject,
  productCreationNotFoundResponseObject,
  productNotFoundResponseObject,
  productSearchBadRequestResponseObject,
  productServiceUnavailableResponseObject,
  productUpdateConflictResponseObject,
  productUpdateNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceSearchNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import {
  productIdParameterObject,
  productIdsParameterObject,
  productStatusesParameterObject,
  productTitleLikeParameterObject,
} from '../../open-api/data/productParameterObjects.js';
import {
  createdProductResponseObject,
  deletedProductResponseObject,
  productPageResponseObject,
  updatedProductResponseObject,
} from '../../open-api/data/productResponseObjects.js';
import { buildGrpcCreateProduct } from '../calculations/buildGrpcCreateProduct.js';
import { buildGrpcProductStatus } from '../calculations/buildGrpcProductStatus.js';
import { buildGrpcUpdateProductRequest } from '../calculations/buildGrpcUpdateProductRequest.js';
import { buildHttpProduct } from '../calculations/buildHttpProduct.js';
import { type ProductSearchParameters } from '../models/ProductSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_ID_PARAMETER: string = 'productId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/products')
export class ProductHttpController {
  readonly #productServiceClient: ProductServiceClient;

  constructor(
    @inject(ProductServiceClient) productServiceClient: ProductServiceClient,
  ) {
    this.#productServiceClient = productServiceClient;
  }

  @OasOperationId('createProduct')
  @OasSummary(
    'Create a product of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(productCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdProductResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, productBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productCreationNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, productCreationConflictResponseObject)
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
    productServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createProduct(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() productCreation: ProductCreation,
  ): Promise<Product> {
    const response: CreateManyProductResponse = await callGrpcUnary(
      this.#productServiceClient.createMany.bind(this.#productServiceClient),
      { products: [buildGrpcCreateProduct(productCreation)], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProduct(response.products[0]);
  }

  @OasOperationId('deleteProduct')
  @OasSummary(
    'Delete a product of a store, with its variants, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedProductResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productServiceUnavailableResponseObject,
  )
  @Delete('/:productId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteProduct(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#productServiceClient.deleteMany.bind(this.#productServiceClient),
      { ids: [productId], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchProducts')
  @OasSummary(
    'Search the products of a store by title and status, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTitleLikeParameterObject)
  @OasParameter(productStatusesParameterObject)
  @OasParameter(productIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, productPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productSearchBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    storeResourceSearchNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchProducts(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: ProductSearchParameters,
  ): Promise<ProductPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyProductResponse = await callGrpcUnary(
      this.#productServiceClient.findMany.bind(this.#productServiceClient),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          statuses: readOneOrManyQueryValues(parameters.statuses).map(
            buildGrpcProductStatus,
          ),
          storeIds: [storeId],
          titleLike: parameters.titleLike,
        },
        pagination: { page, pageSize },
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.products.map((product: ProductMessage): Product =>
        buildHttpProduct(product),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateProduct')
  @OasSummary(
    'Update a product of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdParameterObject)
  @OasRequestBody(productUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedProductResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, productBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productUpdateNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, productUpdateConflictResponseObject)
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
    productServiceUnavailableResponseObject,
  )
  @Patch('/:productId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateProduct(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
    @ValidatedBody() productUpdate: ProductUpdate,
  ): Promise<Product> {
    const response: UpdateProductResponse = await callGrpcUnary(
      this.#productServiceClient.update.bind(this.#productServiceClient),
      buildGrpcUpdateProductRequest(storeId, productId, productUpdate),
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProduct(response.product);
  }
}

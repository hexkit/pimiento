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
  type ProductTag,
  type ProductTagCreation,
  type ProductTagPage,
  type ProductTagUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyProductTagResponse,
  type FindManyProductTagResponse,
  type ProductTag as ProductTagMessage,
  ProductTagServiceClient,
  type UpdateProductTagResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  productTagCreationRequestBodyObject,
  productTagUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  productClassificationServiceUnavailableResponseObject,
  productTagConflictResponseObject,
  productTagNotFoundResponseObject,
  productTagSearchBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceCreationNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import {
  productTagIdParameterObject,
  productTagIdsParameterObject,
  productTagProductIdsParameterObject,
  productTagValueLikeParameterObject,
  productTagValueParameterObject,
} from '../../open-api/data/productParameterObjects.js';
import {
  createdProductTagResponseObject,
  deletedProductTagResponseObject,
  productTagPageResponseObject,
  updatedProductTagResponseObject,
} from '../../open-api/data/productResponseObjects.js';
import { buildHttpProductTag } from '../calculations/buildHttpProductTag.js';
import { type ProductTagSearchParameters } from '../models/ProductTagSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_TAG_ID_PARAMETER: string = 'productTagId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/product-tags')
export class ProductTagHttpController {
  readonly #productTagServiceClient: ProductTagServiceClient;

  constructor(
    @inject(ProductTagServiceClient)
    productTagServiceClient: ProductTagServiceClient,
  ) {
    this.#productTagServiceClient = productTagServiceClient;
  }

  @OasOperationId('createProductTag')
  @OasSummary(
    'Create a product tag of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(productTagCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdProductTagResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    storeResourceCreationNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.CONFLICT, productTagConflictResponseObject)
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
    productClassificationServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createProductTag(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() productTagCreation: ProductTagCreation,
  ): Promise<ProductTag> {
    const response: CreateManyProductTagResponse = await callGrpcUnary(
      this.#productTagServiceClient.createMany.bind(
        this.#productTagServiceClient,
      ),
      { productTags: [{ value: productTagCreation.value }], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductTag(response.productTags[0]);
  }

  @OasOperationId('deleteProductTag')
  @OasSummary(
    'Delete a product tag of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTagIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedProductTagResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productTagNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productClassificationServiceUnavailableResponseObject,
  )
  @Delete('/:productTagId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteProductTag(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_TAG_ID_PARAMETER }) productTagId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#productTagServiceClient.deleteMany.bind(
        this.#productTagServiceClient,
      ),
      { ids: [productTagId], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchProductTags')
  @OasSummary(
    'Search the product tags of a store by value or product, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTagValueParameterObject)
  @OasParameter(productTagValueLikeParameterObject)
  @OasParameter(productTagIdsParameterObject)
  @OasParameter(productTagProductIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, productTagPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productTagSearchBadRequestResponseObject,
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
    productClassificationServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchProductTags(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: ProductTagSearchParameters,
  ): Promise<ProductTagPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyProductTagResponse = await callGrpcUnary(
      this.#productTagServiceClient.findMany.bind(
        this.#productTagServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          productIds: readOneOrManyQueryValues(parameters.productIds),
          storeIds: [storeId],
          value: parameters.value,
          valueLike: parameters.valueLike,
        },
        pagination: { page, pageSize },
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.productTags.map(
        (productTag: ProductTagMessage): ProductTag =>
          buildHttpProductTag(productTag),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateProductTag')
  @OasSummary(
    'Rename a product tag of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTagIdParameterObject)
  @OasRequestBody(productTagUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedProductTagResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productTagNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, productTagConflictResponseObject)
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
    productClassificationServiceUnavailableResponseObject,
  )
  @Patch('/:productTagId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateProductTag(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_TAG_ID_PARAMETER }) productTagId: string,
    @ValidatedBody() productTagUpdate: ProductTagUpdate,
  ): Promise<ProductTag> {
    const response: UpdateProductTagResponse = await callGrpcUnary(
      this.#productTagServiceClient.update.bind(this.#productTagServiceClient),
      { id: productTagId, storeId, value: productTagUpdate.value },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductTag(response.productTag);
  }
}

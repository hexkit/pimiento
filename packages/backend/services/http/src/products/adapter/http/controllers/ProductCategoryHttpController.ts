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
  type ProductCategory,
  type ProductCategoryCreation,
  type ProductCategoryPage,
  type ProductCategoryUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyProductCategoryResponse,
  type FindManyProductCategoryResponse,
  type ProductCategory as ProductCategoryMessage,
  ProductCategoryServiceClient,
  type UpdateProductCategoryResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  productCategoryCreationRequestBodyObject,
  productCategoryUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  productCategoryChangeServiceUnavailableResponseObject,
  productCategoryCreationConflictResponseObject,
  productCategoryCreationNotFoundResponseObject,
  productCategoryDeletionConflictResponseObject,
  productCategoryNotFoundResponseObject,
  productCategorySearchBadRequestResponseObject,
  productCategoryUpdateConflictResponseObject,
  productCategoryUpdateNotFoundResponseObject,
  productClassificationServiceUnavailableResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceSearchNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import {
  productCategoryIdParameterObject,
  productCategoryIdsParameterObject,
  productCategoryNameLikeParameterObject,
  productCategoryNameParameterObject,
  productCategoryParentCategoryIdsParameterObject,
  productCategoryProductIdsParameterObject,
} from '../../open-api/data/productParameterObjects.js';
import {
  createdProductCategoryResponseObject,
  deletedProductCategoryResponseObject,
  productCategoryPageResponseObject,
  updatedProductCategoryResponseObject,
} from '../../open-api/data/productResponseObjects.js';
import { buildGrpcNullableValue } from '../calculations/buildGrpcNullableValue.js';
import { buildHttpProductCategory } from '../calculations/buildHttpProductCategory.js';
import { type ProductCategorySearchParameters } from '../models/ProductCategorySearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_CATEGORY_ID_PARAMETER: string = 'productCategoryId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/product-categories')
export class ProductCategoryHttpController {
  readonly #productCategoryServiceClient: ProductCategoryServiceClient;

  constructor(
    @inject(ProductCategoryServiceClient)
    productCategoryServiceClient: ProductCategoryServiceClient,
  ) {
    this.#productCategoryServiceClient = productCategoryServiceClient;
  }

  @OasOperationId('createProductCategory')
  @OasSummary(
    'Create a product category of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(productCategoryCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdProductCategoryResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    productCategoryCreationNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.CONFLICT,
    productCategoryCreationConflictResponseObject,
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
    productCategoryChangeServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createProductCategory(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() productCategoryCreation: ProductCategoryCreation,
  ): Promise<ProductCategory> {
    const response: CreateManyProductCategoryResponse = await callGrpcUnary(
      this.#productCategoryServiceClient.createMany.bind(
        this.#productCategoryServiceClient,
      ),
      {
        productCategories: [
          {
            description: productCategoryCreation.description,
            handle: productCategoryCreation.handle,
            isActive: productCategoryCreation.isActive ?? false,
            isInternal: productCategoryCreation.isInternal ?? false,
            name: productCategoryCreation.name,
            parentCategoryId: productCategoryCreation.parentCategoryId,
            rank: productCategoryCreation.rank,
            taxClassId: productCategoryCreation.taxClassId,
          },
        ],
        storeId,
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductCategory(response.productCategories[0]);
  }

  @OasOperationId('deleteProductCategory')
  @OasSummary(
    'Delete a product category of a store that has no children, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productCategoryIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedProductCategoryResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productCategoryNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.CONFLICT,
    productCategoryDeletionConflictResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productClassificationServiceUnavailableResponseObject,
  )
  @Delete('/:productCategoryId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteProductCategory(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_CATEGORY_ID_PARAMETER }) productCategoryId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#productCategoryServiceClient.deleteMany.bind(
        this.#productCategoryServiceClient,
      ),
      { ids: [productCategoryId], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchProductCategories')
  @OasSummary(
    'Search the product categories of a store by name or product, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productCategoryNameParameterObject)
  @OasParameter(productCategoryNameLikeParameterObject)
  @OasParameter(productCategoryIdsParameterObject)
  @OasParameter(productCategoryParentCategoryIdsParameterObject)
  @OasParameter(productCategoryProductIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, productCategoryPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productCategorySearchBadRequestResponseObject,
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
  public async searchProductCategories(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: ProductCategorySearchParameters,
  ): Promise<ProductCategoryPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyProductCategoryResponse = await callGrpcUnary(
      this.#productCategoryServiceClient.findMany.bind(
        this.#productCategoryServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          name: parameters.name,
          nameLike: parameters.nameLike,
          parentCategoryIds: readOneOrManyQueryValues(
            parameters.parentCategoryIds,
          ),
          productIds: readOneOrManyQueryValues(parameters.productIds),
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.productCategories.map(
        (productCategory: ProductCategoryMessage): ProductCategory =>
          buildHttpProductCategory(productCategory),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateProductCategory')
  @OasSummary(
    'Update a product category of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productCategoryIdParameterObject)
  @OasRequestBody(productCategoryUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedProductCategoryResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    productCategoryUpdateNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.CONFLICT,
    productCategoryUpdateConflictResponseObject,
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
    productCategoryChangeServiceUnavailableResponseObject,
  )
  @Patch('/:productCategoryId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateProductCategory(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_CATEGORY_ID_PARAMETER }) productCategoryId: string,
    @ValidatedBody() productCategoryUpdate: ProductCategoryUpdate,
  ): Promise<ProductCategory> {
    const response: UpdateProductCategoryResponse = await callGrpcUnary(
      this.#productCategoryServiceClient.update.bind(
        this.#productCategoryServiceClient,
      ),
      {
        description: productCategoryUpdate.description,
        handle: productCategoryUpdate.handle,
        id: productCategoryId,
        isActive: productCategoryUpdate.isActive,
        isInternal: productCategoryUpdate.isInternal,
        name: productCategoryUpdate.name,
        parentCategoryId: buildGrpcNullableValue(
          productCategoryUpdate.parentCategoryId,
        ),
        rank: productCategoryUpdate.rank,
        storeId,
        taxClassId: buildGrpcNullableValue(productCategoryUpdate.taxClassId),
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductCategory(response.productCategory);
  }
}

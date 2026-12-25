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
  type ProductType,
  type ProductTypeCreation,
  type ProductTypePage,
  type ProductTypeUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyProductTypeResponse,
  type FindManyProductTypeResponse,
  type ProductType as ProductTypeMessage,
  ProductTypeServiceClient,
  type UpdateProductTypeResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  productTypeCreationRequestBodyObject,
  productTypeUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  productClassificationServiceUnavailableResponseObject,
  productTypeConflictResponseObject,
  productTypeNotFoundResponseObject,
  productValueSearchBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceCreationNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import {
  productTypeIdParameterObject,
  productTypeIdsParameterObject,
  productTypeValueLikeParameterObject,
} from '../../open-api/data/productParameterObjects.js';
import {
  createdProductTypeResponseObject,
  deletedProductTypeResponseObject,
  productTypePageResponseObject,
  updatedProductTypeResponseObject,
} from '../../open-api/data/productResponseObjects.js';
import { buildHttpProductType } from '../calculations/buildHttpProductType.js';
import { type ProductValueSearchParameters } from '../models/ProductValueSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_TYPE_ID_PARAMETER: string = 'productTypeId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/product-types')
export class ProductTypeHttpController {
  readonly #productTypeServiceClient: ProductTypeServiceClient;

  constructor(
    @inject(ProductTypeServiceClient)
    productTypeServiceClient: ProductTypeServiceClient,
  ) {
    this.#productTypeServiceClient = productTypeServiceClient;
  }

  @OasOperationId('createProductType')
  @OasSummary(
    'Create a product type of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(productTypeCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdProductTypeResponseObject)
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
  @OasResponse(HttpStatusCode.CONFLICT, productTypeConflictResponseObject)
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
  public async createProductType(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() productTypeCreation: ProductTypeCreation,
  ): Promise<ProductType> {
    const response: CreateManyProductTypeResponse = await callGrpcUnary(
      this.#productTypeServiceClient.createMany.bind(
        this.#productTypeServiceClient,
      ),
      { productTypes: [{ value: productTypeCreation.value }], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductType(response.productTypes[0]);
  }

  @OasOperationId('deleteProductType')
  @OasSummary(
    'Delete a product type of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTypeIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedProductTypeResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productTypeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productClassificationServiceUnavailableResponseObject,
  )
  @Delete('/:productTypeId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteProductType(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_TYPE_ID_PARAMETER }) productTypeId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#productTypeServiceClient.deleteMany.bind(
        this.#productTypeServiceClient,
      ),
      { ids: [productTypeId], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchProductTypes')
  @OasSummary(
    'Search the product types of a store by value, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTypeValueLikeParameterObject)
  @OasParameter(productTypeIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, productTypePageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productValueSearchBadRequestResponseObject,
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
  public async searchProductTypes(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: ProductValueSearchParameters,
  ): Promise<ProductTypePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyProductTypeResponse = await callGrpcUnary(
      this.#productTypeServiceClient.findMany.bind(
        this.#productTypeServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          storeIds: [storeId],
          valueLike: parameters.valueLike,
        },
        pagination: { page, pageSize },
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.productTypes.map(
        (productType: ProductTypeMessage): ProductType =>
          buildHttpProductType(productType),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateProductType')
  @OasSummary(
    'Rename a product type of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productTypeIdParameterObject)
  @OasRequestBody(productTypeUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedProductTypeResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productTypeNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, productTypeConflictResponseObject)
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
  @Patch('/:productTypeId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateProductType(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_TYPE_ID_PARAMETER }) productTypeId: string,
    @ValidatedBody() productTypeUpdate: ProductTypeUpdate,
  ): Promise<ProductType> {
    const response: UpdateProductTypeResponse = await callGrpcUnary(
      this.#productTypeServiceClient.update.bind(
        this.#productTypeServiceClient,
      ),
      { id: productTypeId, storeId, value: productTypeUpdate.value },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductType(response.productType);
  }
}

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
  type ProductOption,
  type ProductOptionCreation,
  type ProductOptionPage,
  type ProductOptionUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyProductOptionResponse,
  type FindManyProductOptionResponse,
  type ProductOption as ProductOptionMessage,
  ProductOptionServiceClient,
  type UpdateProductOptionResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  productOptionCreationRequestBodyObject,
  productOptionUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  productClassificationServiceUnavailableResponseObject,
  productOptionBadRequestResponseObject,
  productOptionDeletionConflictResponseObject,
  productOptionNotFoundResponseObject,
  productOptionSearchBadRequestResponseObject,
  productOptionUpdateConflictResponseObject,
  productOptionUpdateNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceCreationNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import {
  productOptionIdParameterObject,
  productOptionIdsParameterObject,
  productOptionIsExclusiveParameterObject,
  productOptionTitleLikeParameterObject,
} from '../../open-api/data/productParameterObjects.js';
import {
  createdProductOptionResponseObject,
  deletedProductOptionResponseObject,
  productOptionPageResponseObject,
  updatedProductOptionResponseObject,
} from '../../open-api/data/productResponseObjects.js';
import { buildGrpcRepeatedValues } from '../calculations/buildGrpcRepeatedValues.js';
import { buildHttpProductOption } from '../calculations/buildHttpProductOption.js';
import { type ProductOptionSearchParameters } from '../models/ProductOptionSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_OPTION_ID_PARAMETER: string = 'productOptionId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/product-options')
export class ProductOptionHttpController {
  readonly #productOptionServiceClient: ProductOptionServiceClient;

  constructor(
    @inject(ProductOptionServiceClient)
    productOptionServiceClient: ProductOptionServiceClient,
  ) {
    this.#productOptionServiceClient = productOptionServiceClient;
  }

  @OasOperationId('createProductOption')
  @OasSummary(
    'Create a product option that the products of a store share, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(productOptionCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdProductOptionResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productOptionBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    storeResourceCreationNotFoundResponseObject,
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
    productClassificationServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createProductOption(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() productOptionCreation: ProductOptionCreation,
  ): Promise<ProductOption> {
    const response: CreateManyProductOptionResponse = await callGrpcUnary(
      this.#productOptionServiceClient.createMany.bind(
        this.#productOptionServiceClient,
      ),
      {
        productOptions: [
          {
            title: productOptionCreation.title,
            values: productOptionCreation.values,
          },
        ],
        storeId,
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductOption(response.productOptions[0]);
  }

  @OasOperationId('deleteProductOption')
  @OasSummary(
    'Delete a product option of a store that no product uses, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productOptionIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedProductOptionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productOptionNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.CONFLICT,
    productOptionDeletionConflictResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productClassificationServiceUnavailableResponseObject,
  )
  @Delete('/:productOptionId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteProductOption(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_OPTION_ID_PARAMETER }) productOptionId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#productOptionServiceClient.deleteMany.bind(
        this.#productOptionServiceClient,
      ),
      { ids: [productOptionId], storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchProductOptions')
  @OasSummary(
    'Search the product options of a store by title, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productOptionTitleLikeParameterObject)
  @OasParameter(productOptionIsExclusiveParameterObject)
  @OasParameter(productOptionIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, productOptionPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productOptionSearchBadRequestResponseObject,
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
  public async searchProductOptions(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: ProductOptionSearchParameters,
  ): Promise<ProductOptionPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyProductOptionResponse = await callGrpcUnary(
      this.#productOptionServiceClient.findMany.bind(
        this.#productOptionServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          isExclusive: parameters.isExclusive,
          storeIds: [storeId],
          titleLike: parameters.titleLike,
        },
        pagination: { page, pageSize },
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.productOptions.map(
        (productOption: ProductOptionMessage): ProductOption =>
          buildHttpProductOption(productOption),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateProductOption')
  @OasSummary(
    'Update a product option of a store, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productOptionIdParameterObject)
  @OasRequestBody(productOptionUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedProductOptionResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productOptionBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    productOptionUpdateNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.CONFLICT,
    productOptionUpdateConflictResponseObject,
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
    productClassificationServiceUnavailableResponseObject,
  )
  @Patch('/:productOptionId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateProductOption(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_OPTION_ID_PARAMETER }) productOptionId: string,
    @ValidatedBody() productOptionUpdate: ProductOptionUpdate,
  ): Promise<ProductOption> {
    const response: UpdateProductOptionResponse = await callGrpcUnary(
      this.#productOptionServiceClient.update.bind(
        this.#productOptionServiceClient,
      ),
      {
        id: productOptionId,
        storeId,
        title: productOptionUpdate.title,
        values: buildGrpcRepeatedValues(productOptionUpdate.values),
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductOption(response.productOption);
  }
}

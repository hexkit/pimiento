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
  type ProductVariant,
  type ProductVariantCreation,
  type ProductVariantPage,
  type ProductVariantUpdate,
} from '@pimiento/backend-http';
import {
  type Price,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import {
  type CreateManyProductVariantResponse,
  type FindManyProductVariantResponse,
  type ProductVariant as ProductVariantMessage,
  ProductServiceClient,
  ProductVariantServiceClient,
  type UpdateProductVariantResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  productVariantCreationRequestBodyObject,
  productVariantUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import { findManyPrices } from '../../../../prices/adapter/grpc/calculations/findManyPrices.js';
import {
  authenticationRequiredResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  productNotFoundResponseObject,
  productVariantBadRequestResponseObject,
  productVariantConflictResponseObject,
  productVariantCreationNotFoundResponseObject,
  productVariantNotFoundResponseObject,
  productVariantSearchBadRequestResponseObject,
  productVariantServiceUnavailableResponseObject,
  productVariantUpdateNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  unprocessableProductVariantResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { findProductOrThrow } from '../../grpc/calculations/findProductOrThrow.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/productGrpcTimeoutMilliseconds.js';
import {
  productIdParameterObject,
  productVariantIdParameterObject,
  productVariantIdsParameterObject,
} from '../../open-api/data/productParameterObjects.js';
import {
  createdProductVariantResponseObject,
  deletedProductVariantResponseObject,
  productVariantPageResponseObject,
  updatedProductVariantResponseObject,
} from '../../open-api/data/productResponseObjects.js';
import { buildGrpcCreateProductVariant } from '../calculations/buildGrpcCreateProductVariant.js';
import { buildGrpcUpdateProductVariantRequest } from '../calculations/buildGrpcUpdateProductVariantRequest.js';
import { buildHttpProductVariant } from '../calculations/buildHttpProductVariant.js';
import { buildHttpProductVariantPrice } from '../calculations/buildHttpProductVariantPrice.js';
import { type ProductVariantSearchParameters } from '../models/ProductVariantSearchParameters.js';

const PRODUCTS_TAG: string = 'products';
const PRODUCT_ID_PARAMETER: string = 'productId';
const PRODUCT_VARIANT_ID_PARAMETER: string = 'productVariantId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/products/:productId/variants')
export class ProductVariantHttpController {
  readonly #priceServiceClient: PriceServiceClient;
  readonly #productServiceClient: ProductServiceClient;
  readonly #productVariantServiceClient: ProductVariantServiceClient;

  constructor(
    @inject(PriceServiceClient) priceServiceClient: PriceServiceClient,
    @inject(ProductServiceClient) productServiceClient: ProductServiceClient,
    @inject(ProductVariantServiceClient)
    productVariantServiceClient: ProductVariantServiceClient,
  ) {
    this.#priceServiceClient = priceServiceClient;
    this.#productServiceClient = productServiceClient;
    this.#productVariantServiceClient = productVariantServiceClient;
  }

  @OasOperationId('createProductVariant')
  @OasSummary(
    'Create a variant of a product with its price set, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdParameterObject)
  @OasRequestBody(productVariantCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdProductVariantResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productVariantBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    productVariantCreationNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.CONFLICT, productVariantConflictResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableProductVariantResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productVariantServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createProductVariant(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
    @ValidatedBody() productVariantCreation: ProductVariantCreation,
  ): Promise<ProductVariant> {
    const response: CreateManyProductVariantResponse = await callGrpcUnary(
      this.#productVariantServiceClient.createMany.bind(
        this.#productVariantServiceClient,
      ),
      {
        productId,
        productVariants: [
          buildGrpcCreateProductVariant(productVariantCreation),
        ],
        storeId,
      },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpProductVariant(
      response.productVariants[0],
      productVariantCreation.priceSet.prices,
    );
  }

  @OasOperationId('deleteProductVariant')
  @OasSummary(
    'Delete a variant of a product and its price set, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdParameterObject)
  @OasParameter(productVariantIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedProductVariantResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, productVariantNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productVariantServiceUnavailableResponseObject,
  )
  @Delete('/:productVariantId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteProductVariant(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
    @Params({ name: PRODUCT_VARIANT_ID_PARAMETER }) productVariantId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#productVariantServiceClient.deleteMany.bind(
        this.#productVariantServiceClient,
      ),
      { ids: [productVariantId], productId, storeId },
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchProductVariants')
  @OasSummary(
    'List the variants of a product, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdParameterObject)
  @OasParameter(productVariantIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, productVariantPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productVariantSearchBadRequestResponseObject,
  )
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
    productVariantServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchProductVariants(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
    @ValidatedQuery() parameters: ProductVariantSearchParameters,
  ): Promise<ProductVariantPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyProductVariantResponse = await callGrpcUnary(
      this.#productVariantServiceClient.findMany.bind(
        this.#productVariantServiceClient,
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

    if (response.productVariants.length === 0) {
      await findProductOrThrow(this.#productServiceClient, storeId, productId);
    }

    return {
      items: await this.#buildHttpProductVariants(response.productVariants),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateProductVariant')
  @OasSummary(
    'Update a variant of a product, as an admin or a manager of the store',
  )
  @OasTag(PRODUCTS_TAG)
  @OasSecurity({ bearerAuth: [] })
  @OasParameter(storeIdParameterObject)
  @OasParameter(productIdParameterObject)
  @OasParameter(productVariantIdParameterObject)
  @OasRequestBody(productVariantUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedProductVariantResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    productVariantBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    productVariantUpdateNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.CONFLICT, productVariantConflictResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableProductVariantResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    productVariantServiceUnavailableResponseObject,
  )
  @Patch('/:productVariantId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateProductVariant(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRODUCT_ID_PARAMETER }) productId: string,
    @Params({ name: PRODUCT_VARIANT_ID_PARAMETER }) productVariantId: string,
    @ValidatedBody() productVariantUpdate: ProductVariantUpdate,
  ): Promise<ProductVariant> {
    const response: UpdateProductVariantResponse = await callGrpcUnary(
      this.#productVariantServiceClient.update.bind(
        this.#productVariantServiceClient,
      ),
      buildGrpcUpdateProductVariantRequest(
        { id: productVariantId, productId, storeId },
        productVariantUpdate,
      ),
      PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
    );

    const productVariant: ProductVariantMessage | undefined =
      response.productVariant;
    const prices: Price[] = await findManyPrices(
      this.#priceServiceClient,
      productVariant === undefined ? [] : [productVariant.priceSetId],
    );

    return buildHttpProductVariant(
      productVariant,
      prices.map(buildHttpProductVariantPrice),
    );
  }

  async #buildHttpProductVariants(
    productVariants: readonly ProductVariantMessage[],
  ): Promise<ProductVariant[]> {
    const prices: Price[] = await findManyPrices(
      this.#priceServiceClient,
      productVariants.map(
        (productVariant: ProductVariantMessage): string =>
          productVariant.priceSetId,
      ),
    );

    return productVariants.map(
      (productVariant: ProductVariantMessage): ProductVariant =>
        buildHttpProductVariant(
          productVariant,
          prices
            .filter(
              (price: Price): boolean =>
                price.priceSetId === productVariant.priceSetId,
            )
            .map(buildHttpProductVariantPrice),
        ),
    );
  }
}

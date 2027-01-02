import 'reflect-metadata';

import {
  Controller,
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
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  CartServiceClient,
  type Cart as CartMessage,
  type CreateCartResponse,
  type FindManyCartResponse,
} from '@pimiento/backend-cart-grpc';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type Cart,
  type CartCreation,
  type CartPage,
  type CartUpdate,
} from '@pimiento/backend-http';
import {
  type Store,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import { pageParameterObject } from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  cartCreationRequestBodyObject,
  cartUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  cartCreationConflictResponseObject,
  cartCreationNotFoundResponseObject,
  cartNotFoundResponseObject,
  cartSearchBadRequestResponseObject,
  cartServiceUnavailableResponseObject,
  cartUpdateConflictResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { findManyStores } from '../../../../stores/adapter/grpc/calculations/findManyStores.js';
import { findStoreOrThrow } from '../../../../stores/adapter/grpc/calculations/findStoreOrThrow.js';
import { findAuthenticatedUserId } from '../../../../users/adapter/grpc/calculations/findAuthenticatedUserId.js';
import { AuthenticatedUserGuard } from '../../../../users/adapter/http/guards/AuthenticatedUserGuard.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/cartGrpcTimeoutMilliseconds.js';
import {
  cartIdParameterObject,
  cartIdsParameterObject,
  cartIsCompletedParameterObject,
  cartPageSizeParameterObject,
  cartStoreIdsParameterObject,
} from '../../open-api/data/cartParameterObjects.js';
import {
  cartPageResponseObject,
  createdCartResponseObject,
  updatedCartResponseObject,
} from '../../open-api/data/cartResponseObjects.js';
import { buildGrpcCartAddressChange } from '../calculations/buildGrpcCartAddressChange.js';
import { buildHttpCart } from '../calculations/buildHttpCart.js';
import { type CartSearchParameters } from '../models/CartSearchParameters.js';

const CART_ID_PARAMETER: string = 'cartId';
const CARTS_TAG: string = 'carts';

@Controller('/v1/carts')
export class CartHttpController {
  readonly #accessTokenServiceClient: AccessTokenServiceClient;
  readonly #cartServiceClient: CartServiceClient;
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(CartServiceClient)
    cartServiceClient: CartServiceClient,
    @inject(StoreServiceClient)
    storeServiceClient: StoreServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#cartServiceClient = cartServiceClient;
    this.#storeServiceClient = storeServiceClient;
  }

  @OasOperationId('createCart')
  @OasSummary('Create a cart of the signed-in user in a store')
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasRequestBody(cartCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdCartResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, cartCreationNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, cartCreationConflictResponseObject)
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
    cartServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(AuthenticatedUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createCart(
    @ValidatedBody() cartCreation: CartCreation,
    @BearerToken() accessToken: string,
  ): Promise<Cart> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    const store: Store = await findStoreOrThrow(
      this.#storeServiceClient,
      cartCreation.storeId,
    );

    const response: CreateCartResponse = await callGrpcUnary(
      this.#cartServiceClient.create.bind(this.#cartServiceClient),
      {
        countryCode: cartCreation.countryCode,
        storeId: store.id,
        userId,
      },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpCart(response.cart, store.name);
  }

  @OasOperationId('searchCarts')
  @OasSummary(
    'List the carts of the signed-in user, one page at a time, newest first',
  )
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdsParameterObject)
  @OasParameter(cartStoreIdsParameterObject)
  @OasParameter(cartIsCompletedParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(cartPageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, cartPageResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, cartSearchBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    cartServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(AuthenticatedUserGuard)
  public async searchCarts(
    @ValidatedQuery() parameters: CartSearchParameters,
    @BearerToken() accessToken: string,
  ): Promise<CartPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    const response: FindManyCartResponse = await callGrpcUnary(
      this.#cartServiceClient.findMany.bind(this.#cartServiceClient),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          isCompleted: parameters.isCompleted,
          storeIds: readOneOrManyQueryValues(parameters.storeIds),
          userIds: [userId],
        },
        pagination: { page, pageSize },
      },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );

    const stores: Store[] = await findManyStores(
      this.#storeServiceClient,
      new Set(response.carts.map((cart: CartMessage): string => cart.storeId)),
    );
    const storeNameById: Map<string, string> = new Map(
      stores.map(({ id, name }: Store) => [id, name]),
    );

    return {
      items: response.carts.map((cart: CartMessage): Cart =>
        buildHttpCart(cart, storeNameById.get(cart.storeId) ?? null),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateCart')
  @OasSummary(
    'Change the country and the addresses of a cart of the signed-in user',
  )
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasRequestBody(cartUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, updatedCartResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, cartNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, cartUpdateConflictResponseObject)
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
    cartServiceUnavailableResponseObject,
  )
  @Patch('/:cartId')
  @UseGuard(AuthenticatedUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async updateCart(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @ValidatedBody() cartUpdate: CartUpdate,
    @BearerToken() accessToken: string,
  ): Promise<void> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    await callGrpcUnary(
      this.#cartServiceClient.update.bind(this.#cartServiceClient),
      {
        billingAddress: buildGrpcCartAddressChange(cartUpdate.billingAddress),
        countryCode: cartUpdate.countryCode,
        id: cartId,
        shippingAddress: buildGrpcCartAddressChange(cartUpdate.shippingAddress),
        userId,
      },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}

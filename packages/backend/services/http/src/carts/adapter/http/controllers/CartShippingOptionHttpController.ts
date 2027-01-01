import 'reflect-metadata';

import {
  Controller,
  Get,
  HttpStatusCode,
  Params,
  UseGuard,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasParameter,
  OasResponse,
  OasSecurity,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import { ValidatedQuery } from '@inversifyjs/open-api-validation';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  CartServiceClient,
  CartShippingOptionServiceClient,
  type FindManyCartShippingOptionResponse,
} from '@pimiento/backend-cart-grpc';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type CartShippingOptionPage } from '@pimiento/backend-http';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  authenticationRequiredResponseObject,
  cartNotFoundResponseObject,
  cartServiceUnavailableResponseObject,
  cartShippingOptionSearchBadRequestResponseObject,
  internalServerErrorResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { findAuthenticatedUserId } from '../../../../users/adapter/grpc/calculations/findAuthenticatedUserId.js';
import { AuthenticatedUserGuard } from '../../../../users/adapter/http/guards/AuthenticatedUserGuard.js';
import { checkCartExists } from '../../grpc/calculations/checkCartExists.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/cartGrpcTimeoutMilliseconds.js';
import {
  cartIdParameterObject,
  cartShippingOptionIdsParameterObject,
} from '../../open-api/data/cartParameterObjects.js';
import { cartShippingOptionPageResponseObject } from '../../open-api/data/cartResponseObjects.js';
import { buildHttpCartShippingOption } from '../calculations/buildHttpCartShippingOption.js';
import { type CartShippingOptionSearchParameters } from '../models/CartShippingOptionSearchParameters.js';

const CART_ID_PARAMETER: string = 'cartId';
const CARTS_TAG: string = 'carts';

@Controller('/v1/carts/:cartId/shipping-options')
export class CartShippingOptionHttpController {
  readonly #accessTokenServiceClient: AccessTokenServiceClient;
  readonly #cartServiceClient: CartServiceClient;
  readonly #cartShippingOptionServiceClient: CartShippingOptionServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(CartServiceClient)
    cartServiceClient: CartServiceClient,
    @inject(CartShippingOptionServiceClient)
    cartShippingOptionServiceClient: CartShippingOptionServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#cartServiceClient = cartServiceClient;
    this.#cartShippingOptionServiceClient = cartShippingOptionServiceClient;
  }

  @OasOperationId('searchCartShippingOptions')
  @OasSummary(
    'List the shipping options a cart of the signed-in user can use, one page at a time',
  )
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasParameter(cartShippingOptionIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, cartShippingOptionPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    cartShippingOptionSearchBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, cartNotFoundResponseObject)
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
  public async searchCartShippingOptions(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @ValidatedQuery() parameters: CartShippingOptionSearchParameters,
    @BearerToken() accessToken: string,
  ): Promise<CartShippingOptionPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    const response: FindManyCartShippingOptionResponse = await callGrpcUnary(
      this.#cartShippingOptionServiceClient.findMany.bind(
        this.#cartShippingOptionServiceClient,
      ),
      {
        filters: {
          cartId,
          ids: readOneOrManyQueryValues(parameters.ids),
          userId,
        },
        pagination: { page, pageSize },
      },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.cartShippingOptions.length === 0) {
      await checkCartExists(this.#cartServiceClient, cartId, userId);
    }

    return {
      items: response.cartShippingOptions.map(buildHttpCartShippingOption),
      page,
      pageSize,
    };
  }
}

import 'reflect-metadata';

import {
  Controller,
  Delete,
  HttpStatusCode,
  Params,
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
import { ValidatedBody } from '@inversifyjs/open-api-validation';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import { CartServiceClient } from '@pimiento/backend-cart-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type CartShippingMethodCreation } from '@pimiento/backend-http';
import { inject } from 'inversify';

import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import { cartShippingMethodCreationRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  cartCompletedConflictResponseObject,
  cartServiceUnavailableResponseObject,
  cartShippingMethodCreationConflictResponseObject,
  cartShippingMethodCreationNotFoundResponseObject,
  cartShippingMethodNotFoundResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { findAuthenticatedUserId } from '../../../../users/adapter/grpc/calculations/findAuthenticatedUserId.js';
import { AuthenticatedUserGuard } from '../../../../users/adapter/http/guards/AuthenticatedUserGuard.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/cartGrpcTimeoutMilliseconds.js';
import {
  cartIdParameterObject,
  cartShippingMethodIdParameterObject,
} from '../../open-api/data/cartParameterObjects.js';
import {
  addedCartShippingMethodResponseObject,
  deletedCartShippingMethodResponseObject,
} from '../../open-api/data/cartResponseObjects.js';

const CART_ID_PARAMETER: string = 'cartId';
const CART_SHIPPING_METHOD_ID_PARAMETER: string = 'cartShippingMethodId';
const CARTS_TAG: string = 'carts';

@Controller('/v1/carts/:cartId/shipping-methods')
export class CartShippingMethodHttpController {
  readonly #accessTokenServiceClient: AccessTokenServiceClient;
  readonly #cartServiceClient: CartServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(CartServiceClient)
    cartServiceClient: CartServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#cartServiceClient = cartServiceClient;
  }

  @OasOperationId('addCartShippingMethod')
  @OasSummary('Choose a shipping option for a cart of the signed-in user')
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasRequestBody(cartShippingMethodCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, addedCartShippingMethodResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    cartShippingMethodCreationNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.CONFLICT,
    cartShippingMethodCreationConflictResponseObject,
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
    cartServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(AuthenticatedUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async addCartShippingMethod(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @ValidatedBody() cartShippingMethodCreation: CartShippingMethodCreation,
    @BearerToken() accessToken: string,
  ): Promise<void> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    await callGrpcUnary(
      this.#cartServiceClient.addShippingMethod.bind(this.#cartServiceClient),
      {
        cartId,
        shippingOptionId: cartShippingMethodCreation.shippingOptionId,
        userId,
      },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('deleteCartShippingMethod')
  @OasSummary('Delete a shipping method of a cart of the signed-in user')
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasParameter(cartShippingMethodIdParameterObject)
  @OasResponse(
    HttpStatusCode.NO_CONTENT,
    deletedCartShippingMethodResponseObject,
  )
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    cartShippingMethodNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.CONFLICT, cartCompletedConflictResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    cartServiceUnavailableResponseObject,
  )
  @Delete('/:cartShippingMethodId')
  @UseGuard(AuthenticatedUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteCartShippingMethod(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @Params({ name: CART_SHIPPING_METHOD_ID_PARAMETER })
    cartShippingMethodId: string,
    @BearerToken() accessToken: string,
  ): Promise<void> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    await callGrpcUnary(
      this.#cartServiceClient.deleteShippingMethod.bind(
        this.#cartServiceClient,
      ),
      { cartId, id: cartShippingMethodId, userId },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}

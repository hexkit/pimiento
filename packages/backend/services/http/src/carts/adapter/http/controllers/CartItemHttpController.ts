import 'reflect-metadata';

import {
  Controller,
  Delete,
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
import { ValidatedBody } from '@inversifyjs/open-api-validation';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import { CartServiceClient } from '@pimiento/backend-cart-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type CartItemCreation,
  type CartItemUpdate,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import {
  cartItemCreationRequestBodyObject,
  cartItemUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  cartCompletedConflictResponseObject,
  cartItemCreationConflictResponseObject,
  cartItemCreationNotFoundResponseObject,
  cartItemNotFoundResponseObject,
  cartServiceUnavailableResponseObject,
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
  cartItemIdParameterObject,
} from '../../open-api/data/cartParameterObjects.js';
import {
  addedCartItemResponseObject,
  deletedCartItemResponseObject,
  updatedCartItemResponseObject,
} from '../../open-api/data/cartResponseObjects.js';

const CART_ID_PARAMETER: string = 'cartId';
const CART_ITEM_ID_PARAMETER: string = 'cartItemId';
const CARTS_TAG: string = 'carts';

@Controller('/v1/carts/:cartId/items')
export class CartItemHttpController {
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

  @OasOperationId('addCartItem')
  @OasSummary(
    'Add a product variant to a cart of the signed-in user, or to the quantity of its item',
  )
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasRequestBody(cartItemCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, addedCartItemResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, cartItemCreationNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, cartItemCreationConflictResponseObject)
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
  public async addCartItem(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @ValidatedBody() cartItemCreation: CartItemCreation,
    @BearerToken() accessToken: string,
  ): Promise<void> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    await callGrpcUnary(
      this.#cartServiceClient.addItems.bind(this.#cartServiceClient),
      {
        cartId,
        expectedCountryCode: cartItemCreation.countryCode,
        items: [
          {
            productVariantId: cartItemCreation.productVariantId,
            quantity: cartItemCreation.quantity,
          },
        ],
        userId,
      },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('deleteCartItem')
  @OasSummary('Delete an item of a cart of the signed-in user')
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasParameter(cartItemIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedCartItemResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, cartItemNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, cartCompletedConflictResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    cartServiceUnavailableResponseObject,
  )
  @Delete('/:cartItemId')
  @UseGuard(AuthenticatedUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteCartItem(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @Params({ name: CART_ITEM_ID_PARAMETER }) cartItemId: string,
    @BearerToken() accessToken: string,
  ): Promise<void> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    await callGrpcUnary(
      this.#cartServiceClient.deleteItem.bind(this.#cartServiceClient),
      { cartId, id: cartItemId, userId },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('updateCartItem')
  @OasSummary('Replace the quantity of an item of a cart of the signed-in user')
  @OasTag(CARTS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(cartIdParameterObject)
  @OasParameter(cartItemIdParameterObject)
  @OasRequestBody(cartItemUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, updatedCartItemResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, cartItemNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, cartCompletedConflictResponseObject)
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
  @Patch('/:cartItemId')
  @UseGuard(AuthenticatedUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async updateCartItem(
    @Params({ name: CART_ID_PARAMETER }) cartId: string,
    @Params({ name: CART_ITEM_ID_PARAMETER }) cartItemId: string,
    @ValidatedBody() cartItemUpdate: CartItemUpdate,
    @BearerToken() accessToken: string,
  ): Promise<void> {
    const userId: string = await findAuthenticatedUserId(
      this.#accessTokenServiceClient,
      accessToken,
    );

    await callGrpcUnary(
      this.#cartServiceClient.updateItem.bind(this.#cartServiceClient),
      { cartId, id: cartItemId, quantity: cartItemUpdate.quantity, userId },
      CART_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}

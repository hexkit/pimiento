import 'reflect-metadata';

import {
  Controller,
  Get,
  HttpStatusCode,
  Params,
  Patch,
  Post,
  StatusCode,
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
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type Store as HttpStore,
  type StoreCreation,
  type StoreUpdate,
} from '@pimiento/backend-http';
import {
  type CreateStoreResponse,
  type GetStoreResponse,
  StoreServiceClient,
  type UpdateStoreResponse,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import {
  storeCreationRequestBodyObject,
  storeUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  roleForbiddenResponseObject,
  storeConflictResponseObject,
  storeNotFoundResponseObject,
  storeServiceUnavailableResponseObject,
  unprocessableStoreResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { storeIdParameterObject } from '../../open-api/data/storeParameterObjects.js';
import {
  createdStoreResponseObject,
  renamedStoreResponseObject,
  storeResponseObject,
} from '../../open-api/data/storeResponseObjects.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';

const STORE_ID_PARAMETER: string = 'storeId';
const STORES_TAG: string = 'stores';
const STORE_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

@Controller('/v1/stores')
export class StoreHttpController {
  constructor(
    @inject(AccessTokenServiceClient)
    private readonly accessTokenServiceClient: AccessTokenServiceClient,
    @inject(StoreServiceClient)
    private readonly storeServiceClient: StoreServiceClient,
  ) {}

  @OasOperationId('createStore')
  @OasSummary('Create a store, as an admin')
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasRequestBody(storeCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdStoreResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, storeConflictResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableStoreResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Post()
  @StatusCode(HttpStatusCode.CREATED)
  public async createStore(
    @BearerToken() accessToken: string,
    @ValidatedBody() storeCreation: StoreCreation,
  ): Promise<HttpStore> {
    await callGrpcUnary(
      this.accessTokenServiceClient.authenticateAdmin.bind(
        this.accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    const response: CreateStoreResponse = await callGrpcUnary(
      this.storeServiceClient.create.bind(this.storeServiceClient),
      { name: storeCreation.name },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStore(response);
  }

  @OasOperationId('findStore')
  @OasSummary('Read a store')
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasResponse(HttpStatusCode.OK, storeResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Get('/:storeId')
  public async findStore(
    @BearerToken() accessToken: string,
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
  ): Promise<HttpStore> {
    await callGrpcUnary(
      this.accessTokenServiceClient.authenticate.bind(
        this.accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    const response: GetStoreResponse = await callGrpcUnary(
      this.storeServiceClient.get.bind(this.storeServiceClient),
      { id: storeId },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStore(response);
  }

  @OasOperationId('updateStore')
  @OasSummary('Rename a store, as an admin')
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(storeUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, renamedStoreResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, storeConflictResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableStoreResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Patch('/:storeId')
  public async updateStore(
    @BearerToken() accessToken: string,
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() storeUpdate: StoreUpdate,
  ): Promise<HttpStore> {
    await callGrpcUnary(
      this.accessTokenServiceClient.authenticateAdmin.bind(
        this.accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    const response: UpdateStoreResponse = await callGrpcUnary(
      this.storeServiceClient.update.bind(this.storeServiceClient),
      { id: storeId, name: storeUpdate.name },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStore(response);
  }
}

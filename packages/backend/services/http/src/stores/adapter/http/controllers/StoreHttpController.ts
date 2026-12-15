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
import { AccessTokenInputPort } from '@pimiento/backend-auth-application';
import {
  type Store as HttpStore,
  type StoreCreation,
  type StoreUpdate,
} from '@pimiento/backend-http';
import {
  type Store,
  StoreManagementInputPort,
} from '@pimiento/backend-store-application';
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
  serviceUnavailableResponseObject,
  storeConflictResponseObject,
  storeNotFoundResponseObject,
  unprocessableStoreResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { storeIdParameterObject } from '../../open-api/data/storeParameterObjects.js';
import {
  createdStoreResponseObject,
  renamedStoreResponseObject,
  storeResponseObject,
} from '../../open-api/data/storeResponseObjects.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';

const STORE_ID_PARAMETER: string = 'storeId';
const STORES_TAG: string = 'stores';

@Controller('/v1/stores')
export class StoreHttpController {
  constructor(
    @inject(AccessTokenInputPort)
    private readonly accessTokenInputPort: AccessTokenInputPort,
    @inject(StoreManagementInputPort)
    private readonly storeManagementInputPort: StoreManagementInputPort,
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
    serviceUnavailableResponseObject,
  )
  @Post()
  @StatusCode(HttpStatusCode.CREATED)
  public async createStore(
    @BearerToken() accessToken: string,
    @ValidatedBody() storeCreation: StoreCreation,
  ): Promise<HttpStore> {
    await this.accessTokenInputPort.authenticateAdmin(accessToken);

    const store: Store = await this.storeManagementInputPort.create({
      name: storeCreation.name,
    });

    return buildHttpStore(store);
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
    serviceUnavailableResponseObject,
  )
  @Get('/:storeId')
  public async findStore(
    @BearerToken() accessToken: string,
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
  ): Promise<HttpStore> {
    await this.accessTokenInputPort.authenticate(accessToken);

    const store: Store = await this.storeManagementInputPort.findById(storeId);

    return buildHttpStore(store);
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
    serviceUnavailableResponseObject,
  )
  @Patch('/:storeId')
  public async updateStore(
    @BearerToken() accessToken: string,
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() storeUpdate: StoreUpdate,
  ): Promise<HttpStore> {
    await this.accessTokenInputPort.authenticateAdmin(accessToken);

    const store: Store = await this.storeManagementInputPort.update({
      id: storeId,
      name: storeUpdate.name,
    });

    return buildHttpStore(store);
  }
}

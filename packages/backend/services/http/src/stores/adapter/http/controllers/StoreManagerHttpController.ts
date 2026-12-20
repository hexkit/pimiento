import 'reflect-metadata';

import {
  Controller,
  Delete,
  Get,
  HttpStatusCode,
  Params,
  Put,
  StatusCode,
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
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type StoreManagerList } from '@pimiento/backend-http';
import {
  type ListStoreManagersResponse,
  type StoreManager,
  StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import {
  authenticationRequiredResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  roleForbiddenResponseObject,
  storeManagerNotFoundResponseObject,
  storeManagerServiceUnavailableResponseObject,
  storeNotFoundResponseObject,
  storeServiceUnavailableResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { AdminUserGuard } from '../../../../users/adapter/http/guards/AdminUserGuard.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/storeGrpcTimeoutMilliseconds.js';
import {
  managerUserIdParameterObject,
  storeIdParameterObject,
} from '../../open-api/data/storeParameterObjects.js';
import {
  storeManagerAddedResponseObject,
  storeManagerListResponseObject,
  storeManagerRemovedResponseObject,
} from '../../open-api/data/storeResponseObjects.js';

const STORE_ID_PARAMETER: string = 'storeId';
const STORES_TAG: string = 'stores';
const USER_ID_PARAMETER: string = 'userId';

@Controller('/v1/stores/:storeId/managers')
export class StoreManagerHttpController {
  readonly #storeManagerServiceClient: StoreManagerServiceClient;

  constructor(
    @inject(StoreManagerServiceClient)
    storeManagerServiceClient: StoreManagerServiceClient,
  ) {
    this.#storeManagerServiceClient = storeManagerServiceClient;
  }

  @OasOperationId('addStoreManager')
  @OasSummary('Make a user a manager of a store, as an admin')
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(managerUserIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, storeManagerAddedResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, storeManagerNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeManagerServiceUnavailableResponseObject,
  )
  @Put('/:userId')
  @UseGuard(AdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async addStoreManager(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: USER_ID_PARAMETER }) userId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#storeManagerServiceClient.add.bind(this.#storeManagerServiceClient),
      { storeId, userId },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('listStoreManagers')
  @OasSummary('List the managers of a store, as an admin')
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasResponse(HttpStatusCode.OK, storeManagerListResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(AdminUserGuard)
  public async listStoreManagers(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
  ): Promise<StoreManagerList> {
    const response: ListStoreManagersResponse = await callGrpcUnary(
      this.#storeManagerServiceClient.list.bind(
        this.#storeManagerServiceClient,
      ),
      { storeId },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      managers: response.managers.map(
        (manager: StoreManager): StoreManagerList['managers'][number] => ({
          userId: manager.userId,
        }),
      ),
    };
  }

  @OasOperationId('removeStoreManager')
  @OasSummary('Stop a user from managing a store, as an admin')
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(managerUserIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, storeManagerRemovedResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Delete('/:userId')
  @UseGuard(AdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async removeStoreManager(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: USER_ID_PARAMETER }) userId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#storeManagerServiceClient.remove.bind(
        this.#storeManagerServiceClient,
      ),
      { storeId, userId },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}

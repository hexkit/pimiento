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
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type Store as HttpStore,
  type StoreCreation,
  type StorePage,
  type StoreUpdate,
} from '@pimiento/backend-http';
import {
  type CreateStoreResponse,
  type FindManyStoreResponse,
  type Store,
  StoreManagerServiceClient,
  StoreServiceClient,
  type UpdateStoreResponse,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  storeCreationRequestBodyObject,
  storeUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  anyStoreManagementForbiddenResponseObject,
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  roleForbiddenResponseObject,
  storeManagementForbiddenResponseObject,
  storeConflictResponseObject,
  storeNotFoundResponseObject,
  storeSearchBadRequestResponseObject,
  storeServiceUnavailableResponseObject,
  unprocessableStoreResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { isAdminAccessToken } from '../../../../users/adapter/grpc/calculations/isAdminAccessToken.js';
import { AdminUserGuard } from '../../../../users/adapter/http/guards/AdminUserGuard.js';
import { AuthenticatedUserGuard } from '../../../../users/adapter/http/guards/AuthenticatedUserGuard.js';
import { findManagedStoreIds } from '../../grpc/calculations/findManagedStoreIds.js';
import { findStoreOrThrow } from '../../grpc/calculations/findStoreOrThrow.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/storeGrpcTimeoutMilliseconds.js';
import {
  nameLikeParameterObject,
  storeIdParameterObject,
  storeIdsParameterObject,
} from '../../open-api/data/storeParameterObjects.js';
import {
  createdStoreResponseObject,
  deletedStoreResponseObject,
  renamedStoreResponseObject,
  storePageResponseObject,
  storeResponseObject,
} from '../../open-api/data/storeResponseObjects.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';
import { AnyStoreManagerOrAdminUserGuard } from '../guards/AnyStoreManagerOrAdminUserGuard.js';
import { StoreManagerOrAdminUserGuard } from '../guards/StoreManagerOrAdminUserGuard.js';
import { type StoreSearchParameters } from '../models/StoreSearchParameters.js';

const STORE_ID_PARAMETER: string = 'storeId';
const STORES_TAG: string = 'stores';

@Controller('/v1/stores')
export class StoreHttpController {
  readonly #accessTokenServiceClient: AccessTokenServiceClient;
  readonly #storeManagerServiceClient: StoreManagerServiceClient;
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(StoreManagerServiceClient)
    storeManagerServiceClient: StoreManagerServiceClient,
    @inject(StoreServiceClient)
    storeServiceClient: StoreServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#storeManagerServiceClient = storeManagerServiceClient;
    this.#storeServiceClient = storeServiceClient;
  }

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
  @UseGuard(AdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createStore(
    @ValidatedBody() storeCreation: StoreCreation,
  ): Promise<HttpStore> {
    const response: CreateStoreResponse = await callGrpcUnary(
      this.#storeServiceClient.create.bind(this.#storeServiceClient),
      { name: storeCreation.name },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStore(response);
  }

  @OasOperationId('deleteStore')
  @OasSummary(
    'Delete a store and its managers, as an admin or a manager of the store',
  )
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedStoreResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Delete('/:storeId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteStore(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#storeServiceClient.delete.bind(this.#storeServiceClient),
      { id: storeId },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );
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
  @UseGuard(AuthenticatedUserGuard)
  public async findStore(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
  ): Promise<HttpStore> {
    const store: Store = await findStoreOrThrow(
      this.#storeServiceClient,
      storeId,
    );

    return buildHttpStore({ store });
  }

  @OasOperationId('searchStores')
  @OasSummary(
    'List stores, one page at a time: every store as an admin, or the stores the user manages as a store manager',
  )
  @OasTag(STORES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdsParameterObject)
  @OasParameter(nameLikeParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, storePageResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, storeSearchBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(
    HttpStatusCode.FORBIDDEN,
    anyStoreManagementForbiddenResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(AnyStoreManagerOrAdminUserGuard)
  public async searchStores(
    @ValidatedQuery() parameters: StoreSearchParameters,
    @BearerToken() accessToken: string,
  ): Promise<StorePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;
    const requestedStoreIds: string[] = readOneOrManyQueryValues(
      parameters.ids,
    );
    const isAdmin: boolean = await isAdminAccessToken(
      this.#accessTokenServiceClient,
      accessToken,
    );
    const visibleStoreIds: string[] = isAdmin
      ? requestedStoreIds
      : await findManagedStoreIds(
          this.#accessTokenServiceClient,
          this.#storeManagerServiceClient,
          accessToken,
          requestedStoreIds,
        );

    if (!isAdmin && visibleStoreIds.length === 0) {
      return { items: [], page, pageSize };
    }

    const response: FindManyStoreResponse = await callGrpcUnary(
      this.#storeServiceClient.findMany.bind(this.#storeServiceClient),
      {
        filters: { ids: visibleStoreIds, nameLike: parameters.nameLike },
        pagination: { page, pageSize },
      },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.stores.map((store: Store): HttpStore =>
        buildHttpStore({ store }),
      ),
      page,
      pageSize,
    };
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
  @UseGuard(AdminUserGuard)
  public async updateStore(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() storeUpdate: StoreUpdate,
  ): Promise<HttpStore> {
    const response: UpdateStoreResponse = await callGrpcUnary(
      this.#storeServiceClient.update.bind(this.#storeServiceClient),
      { id: storeId, name: storeUpdate.name },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStore(response);
  }
}

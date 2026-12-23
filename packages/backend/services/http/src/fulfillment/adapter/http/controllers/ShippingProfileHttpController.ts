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
import {
  type CreateManyShippingProfileResponse,
  type ShippingProfile as ShippingProfileMessage,
  ShippingProfileServiceClient,
  type UpdateShippingProfileResponse,
  type FindManyShippingProfileResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type ShippingProfile,
  type ShippingProfileCreation,
  type ShippingProfilePage,
  type ShippingProfileUpdate,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  shippingProfileCreationRequestBodyObject,
  shippingProfileUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  fulfillmentSearchBadRequestResponseObject,
  fulfillmentServiceUnavailableResponseObject,
  storeResourceCreationNotFoundResponseObject,
  shippingProfileNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/fulfillmentGrpcTimeoutMilliseconds.js';
import {
  shippingProfileIdParameterObject,
  shippingProfileIdsParameterObject,
  shippingProfileNameLikeParameterObject,
} from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  createdShippingProfileResponseObject,
  deletedShippingProfileResponseObject,
  renamedShippingProfileResponseObject,
  shippingProfilePageResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildHttpShippingProfile } from '../calculations/buildHttpShippingProfile.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';

const SHIPPING_PROFILE_ID_PARAMETER: string = 'shippingProfileId';
const FULFILLMENT_TAG: string = 'fulfillment';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/shipping-profiles')
export class ShippingProfileHttpController {
  readonly #shippingProfileServiceClient: ShippingProfileServiceClient;

  constructor(
    @inject(ShippingProfileServiceClient)
    shippingProfileServiceClient: ShippingProfileServiceClient,
  ) {
    this.#shippingProfileServiceClient = shippingProfileServiceClient;
  }

  @OasOperationId('createShippingProfile')
  @OasSummary(
    'Create a shipping profile of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(shippingProfileCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdShippingProfileResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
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
    fulfillmentServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createShippingProfile(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() shippingProfileCreation: ShippingProfileCreation,
  ): Promise<ShippingProfile> {
    const response: CreateManyShippingProfileResponse = await callGrpcUnary(
      this.#shippingProfileServiceClient.createMany.bind(
        this.#shippingProfileServiceClient,
      ),
      {
        shippingProfiles: [{ name: shippingProfileCreation.name, storeId }],
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpShippingProfile(response.shippingProfiles[0]);
  }

  @OasOperationId('deleteShippingProfile')
  @OasSummary(
    'Delete a shipping profile of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedShippingProfileResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, shippingProfileNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Delete('/:shippingProfileId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteShippingProfile(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: SHIPPING_PROFILE_ID_PARAMETER }) shippingProfileId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#shippingProfileServiceClient.deleteMany.bind(
        this.#shippingProfileServiceClient,
      ),
      { ids: [shippingProfileId], storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchShippingProfiles')
  @OasSummary(
    'Search the shipping profiles of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileNameLikeParameterObject)
  @OasParameter(shippingProfileIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, shippingProfilePageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    fulfillmentSearchBadRequestResponseObject,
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
    fulfillmentServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchShippingProfiles(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: FulfillmentNameSearchParameters,
  ): Promise<ShippingProfilePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyShippingProfileResponse = await callGrpcUnary(
      this.#shippingProfileServiceClient.findMany.bind(
        this.#shippingProfileServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          nameLike: parameters.nameLike,
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.shippingProfiles.map(
        (shippingProfile: ShippingProfileMessage): ShippingProfile =>
          buildHttpShippingProfile(shippingProfile),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateShippingProfile')
  @OasSummary(
    'Rename a shipping profile of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileIdParameterObject)
  @OasRequestBody(shippingProfileUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, renamedShippingProfileResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, shippingProfileNotFoundResponseObject)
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
    fulfillmentServiceUnavailableResponseObject,
  )
  @Patch('/:shippingProfileId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateShippingProfile(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: SHIPPING_PROFILE_ID_PARAMETER }) shippingProfileId: string,
    @ValidatedBody() shippingProfileUpdate: ShippingProfileUpdate,
  ): Promise<ShippingProfile> {
    const response: UpdateShippingProfileResponse = await callGrpcUnary(
      this.#shippingProfileServiceClient.update.bind(
        this.#shippingProfileServiceClient,
      ),
      { id: shippingProfileId, name: shippingProfileUpdate.name, storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpShippingProfile(response.shippingProfile);
  }
}

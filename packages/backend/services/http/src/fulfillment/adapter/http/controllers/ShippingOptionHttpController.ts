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
  type CreateManyShippingOptionResponse,
  type FindManyShippingOptionResponse,
  type FindOneShippingProfileResponse,
  type ShippingOption as ShippingOptionMessage,
  ShippingOptionServiceClient,
  ShippingProfileServiceClient,
  type UpdateShippingOptionResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type ShippingOption,
  type ShippingOptionCreation,
  type ShippingOptionPage,
  type ShippingOptionUpdate,
} from '@pimiento/backend-http';
import {
  type Price,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  shippingOptionCreationRequestBodyObject,
  shippingOptionUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import { findManyPrices } from '../../../../prices/adapter/grpc/calculations/findManyPrices.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  shippingOptionCreationNotFoundResponseObject,
  shippingOptionNotFoundResponseObject,
  shippingOptionSearchBadRequestResponseObject,
  shippingOptionServiceUnavailableResponseObject,
  shippingOptionUpdateNotFoundResponseObject,
  shippingProfileNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/fulfillmentGrpcTimeoutMilliseconds.js';
import {
  shippingOptionIdParameterObject,
  shippingOptionIdsParameterObject,
  shippingProfileIdParameterObject,
} from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  createdShippingOptionResponseObject,
  deletedShippingOptionResponseObject,
  shippingOptionPageResponseObject,
  updatedShippingOptionResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildGrpcShippingOptionPriceSet } from '../calculations/buildGrpcShippingOptionPriceSet.js';
import { buildHttpShippingOption } from '../calculations/buildHttpShippingOption.js';
import { buildHttpShippingOptionPrice } from '../calculations/buildHttpShippingOptionPrice.js';
import { type ShippingOptionSearchParameters } from '../models/ShippingOptionSearchParameters.js';

const FULFILLMENT_TAG: string = 'fulfillment';
const SHIPPING_OPTION_ID_PARAMETER: string = 'shippingOptionId';
const SHIPPING_PROFILE_ID_PARAMETER: string = 'shippingProfileId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller(
  '/v1/stores/:storeId/shipping-profiles/:shippingProfileId/shipping-options',
)
export class ShippingOptionHttpController {
  readonly #priceServiceClient: PriceServiceClient;
  readonly #shippingOptionServiceClient: ShippingOptionServiceClient;
  readonly #shippingProfileServiceClient: ShippingProfileServiceClient;

  constructor(
    @inject(PriceServiceClient)
    priceServiceClient: PriceServiceClient,
    @inject(ShippingOptionServiceClient)
    shippingOptionServiceClient: ShippingOptionServiceClient,
    @inject(ShippingProfileServiceClient)
    shippingProfileServiceClient: ShippingProfileServiceClient,
  ) {
    this.#priceServiceClient = priceServiceClient;
    this.#shippingOptionServiceClient = shippingOptionServiceClient;
    this.#shippingProfileServiceClient = shippingProfileServiceClient;
  }

  @OasOperationId('createShippingOption')
  @OasSummary(
    'Create a shipping option of a shipping profile with its price set, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileIdParameterObject)
  @OasRequestBody(shippingOptionCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdShippingOptionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    shippingOptionCreationNotFoundResponseObject,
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
    shippingOptionServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createShippingOption(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: SHIPPING_PROFILE_ID_PARAMETER }) shippingProfileId: string,
    @ValidatedBody() shippingOptionCreation: ShippingOptionCreation,
  ): Promise<ShippingOption> {
    const response: CreateManyShippingOptionResponse = await callGrpcUnary(
      this.#shippingOptionServiceClient.createMany.bind(
        this.#shippingOptionServiceClient,
      ),
      {
        shippingOptions: [
          {
            name: shippingOptionCreation.name,
            priceSet: buildGrpcShippingOptionPriceSet(
              shippingOptionCreation.priceSet,
            ),
            serviceZoneId: shippingOptionCreation.serviceZoneId,
            shippingProfileId,
          },
        ],
        storeId,
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpShippingOption(
      response.shippingOptions[0],
      shippingOptionCreation.priceSet.prices,
    );
  }

  @OasOperationId('deleteShippingOption')
  @OasSummary(
    'Delete a shipping option of a shipping profile and its price set, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileIdParameterObject)
  @OasParameter(shippingOptionIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedShippingOptionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, shippingOptionNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    shippingOptionServiceUnavailableResponseObject,
  )
  @Delete('/:shippingOptionId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteShippingOption(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: SHIPPING_PROFILE_ID_PARAMETER }) shippingProfileId: string,
    @Params({ name: SHIPPING_OPTION_ID_PARAMETER }) shippingOptionId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#shippingOptionServiceClient.deleteMany.bind(
        this.#shippingOptionServiceClient,
      ),
      { ids: [shippingOptionId], shippingProfileId, storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchShippingOptions')
  @OasSummary(
    'List the shipping options of a shipping profile, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileIdParameterObject)
  @OasParameter(shippingOptionIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, shippingOptionPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    shippingOptionSearchBadRequestResponseObject,
  )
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
    shippingOptionServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchShippingOptions(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: SHIPPING_PROFILE_ID_PARAMETER }) shippingProfileId: string,
    @ValidatedQuery() parameters: ShippingOptionSearchParameters,
  ): Promise<ShippingOptionPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyShippingOptionResponse = await callGrpcUnary(
      this.#shippingOptionServiceClient.findMany.bind(
        this.#shippingOptionServiceClient,
      ),
      {
        filters: {
          fulfillmentSetIds: [],
          ids: readOneOrManyQueryValues(parameters.ids),
          serviceZoneIds: [],
          shippingProfileIds: [shippingProfileId],
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.shippingOptions.length === 0) {
      await this.#checkShippingProfileExists(storeId, shippingProfileId);
    }

    return {
      items: await this.#buildHttpShippingOptions(response.shippingOptions),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateShippingOption')
  @OasSummary(
    'Update a shipping option of a shipping profile, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(shippingProfileIdParameterObject)
  @OasParameter(shippingOptionIdParameterObject)
  @OasRequestBody(shippingOptionUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedShippingOptionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    shippingOptionUpdateNotFoundResponseObject,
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
    shippingOptionServiceUnavailableResponseObject,
  )
  @Patch('/:shippingOptionId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateShippingOption(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: SHIPPING_PROFILE_ID_PARAMETER }) shippingProfileId: string,
    @Params({ name: SHIPPING_OPTION_ID_PARAMETER }) shippingOptionId: string,
    @ValidatedBody() shippingOptionUpdate: ShippingOptionUpdate,
  ): Promise<ShippingOption> {
    const response: UpdateShippingOptionResponse = await callGrpcUnary(
      this.#shippingOptionServiceClient.update.bind(
        this.#shippingOptionServiceClient,
      ),
      {
        id: shippingOptionId,
        name: shippingOptionUpdate.name,
        priceSet:
          shippingOptionUpdate.priceSet === undefined
            ? undefined
            : buildGrpcShippingOptionPriceSet(shippingOptionUpdate.priceSet),
        serviceZoneId: shippingOptionUpdate.serviceZoneId,
        shippingProfileId,
        storeId,
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    const shippingOption: ShippingOptionMessage | undefined =
      response.shippingOption;
    const prices: Price[] = await findManyPrices(
      this.#priceServiceClient,
      shippingOption === undefined ? [] : [shippingOption.priceSetId],
    );

    return buildHttpShippingOption(
      shippingOption,
      prices.map(buildHttpShippingOptionPrice),
    );
  }

  async #buildHttpShippingOptions(
    shippingOptions: readonly ShippingOptionMessage[],
  ): Promise<ShippingOption[]> {
    const prices: Price[] = await findManyPrices(
      this.#priceServiceClient,
      shippingOptions.map(
        (shippingOption: ShippingOptionMessage): string =>
          shippingOption.priceSetId,
      ),
    );

    return shippingOptions.map(
      (shippingOption: ShippingOptionMessage): ShippingOption =>
        buildHttpShippingOption(
          shippingOption,
          prices
            .filter(
              (price: Price): boolean =>
                price.priceSetId === shippingOption.priceSetId,
            )
            .map(buildHttpShippingOptionPrice),
        ),
    );
  }

  async #checkShippingProfileExists(
    storeId: string,
    shippingProfileId: string,
  ): Promise<void> {
    const response: FindOneShippingProfileResponse = await callGrpcUnary(
      this.#shippingProfileServiceClient.findOne.bind(
        this.#shippingProfileServiceClient,
      ),
      { filters: { ids: [shippingProfileId], storeIds: [storeId] } },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.shippingProfile === undefined) {
      throw new ProblemError('shipping-profile-not-found');
    }
  }
}

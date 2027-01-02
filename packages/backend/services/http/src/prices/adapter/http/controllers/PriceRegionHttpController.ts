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
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type PriceRegion,
  type PriceRegionCreation,
  type PriceRegionPage,
  type PriceRegionUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyPriceRegionResponse,
  type FindManyPriceRegionResponse,
  type PriceRegion as PriceRegionMessage,
  type PriceRegionCountry,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
  type UpdatePriceRegionResponse,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  priceRegionCreationRequestBodyObject,
  priceRegionUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  priceRegionBadRequestResponseObject,
  priceRegionConflictResponseObject,
  priceRegionCreationNotFoundResponseObject,
  priceRegionNotFoundResponseObject,
  priceRegionSearchBadRequestResponseObject,
  priceRegionServiceUnavailableResponseObject,
  priceRegionUpdateNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceSearchNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { findManyPriceRegionCountries } from '../../grpc/calculations/findManyPriceRegionCountries.js';
import { PRICE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/priceGrpcTimeoutMilliseconds.js';
import {
  priceRegionIdParameterObject,
  priceRegionIdsParameterObject,
} from '../../open-api/data/priceRegionParameterObjects.js';
import {
  createdPriceRegionResponseObject,
  deletedPriceRegionResponseObject,
  updatedPriceRegionResponseObject,
  priceRegionPageResponseObject,
} from '../../open-api/data/priceRegionResponseObjects.js';
import { buildHttpPriceRegion } from '../calculations/buildHttpPriceRegion.js';
import { type PriceRegionSearchParameters } from '../models/PriceRegionSearchParameters.js';

const PRICE_REGION_ID_PARAMETER: string = 'priceRegionId';
const PRICE_REGIONS_TAG: string = 'price-regions';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/price-regions')
export class PriceRegionHttpController {
  readonly #priceRegionCountryServiceClient: PriceRegionCountryServiceClient;
  readonly #priceRegionServiceClient: PriceRegionServiceClient;

  constructor(
    @inject(PriceRegionCountryServiceClient)
    priceRegionCountryServiceClient: PriceRegionCountryServiceClient,
    @inject(PriceRegionServiceClient)
    priceRegionServiceClient: PriceRegionServiceClient,
  ) {
    this.#priceRegionCountryServiceClient = priceRegionCountryServiceClient;
    this.#priceRegionServiceClient = priceRegionServiceClient;
  }

  @OasOperationId('createPriceRegion')
  @OasSummary(
    'Create a price region of a store, as an admin or a manager of the store',
  )
  @OasTag(PRICE_REGIONS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(priceRegionCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdPriceRegionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, priceRegionBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    priceRegionCreationNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.CONFLICT, priceRegionConflictResponseObject)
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
    priceRegionServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createPriceRegion(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() priceRegionCreation: PriceRegionCreation,
  ): Promise<PriceRegion> {
    const response: CreateManyPriceRegionResponse = await callGrpcUnary(
      this.#priceRegionServiceClient.createMany.bind(
        this.#priceRegionServiceClient,
      ),
      {
        priceRegions: [
          {
            countryCodes: priceRegionCreation.countryCodes,
            currencyCode: priceRegionCreation.currencyCode,
            name: priceRegionCreation.name,
            pricesIncludeTax: priceRegionCreation.pricesIncludeTax,
            storeId,
          },
        ],
      },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpPriceRegion(
      response.priceRegions[0],
      priceRegionCreation.countryCodes,
    );
  }

  @OasOperationId('deletePriceRegion')
  @OasSummary(
    'Delete a price region of a store, as an admin or a manager of the store',
  )
  @OasTag(PRICE_REGIONS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(priceRegionIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedPriceRegionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, priceRegionNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    priceRegionServiceUnavailableResponseObject,
  )
  @Delete('/:priceRegionId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deletePriceRegion(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRICE_REGION_ID_PARAMETER }) priceRegionId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#priceRegionServiceClient.deleteMany.bind(
        this.#priceRegionServiceClient,
      ),
      { ids: [priceRegionId], storeId },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchPriceRegions')
  @OasSummary(
    'Search the price regions of a store, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(PRICE_REGIONS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(priceRegionIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, priceRegionPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    priceRegionSearchBadRequestResponseObject,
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
    priceRegionServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchPriceRegions(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: PriceRegionSearchParameters,
  ): Promise<PriceRegionPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyPriceRegionResponse = await callGrpcUnary(
      this.#priceRegionServiceClient.findMany.bind(
        this.#priceRegionServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: await this.#buildHttpPriceRegions(response.priceRegions),
      page,
      pageSize,
    };
  }

  @OasOperationId('updatePriceRegion')
  @OasSummary(
    'Update a price region of a store, as an admin or a manager of the store',
  )
  @OasTag(PRICE_REGIONS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(priceRegionIdParameterObject)
  @OasRequestBody(priceRegionUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedPriceRegionResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, priceRegionBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    priceRegionUpdateNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.CONFLICT, priceRegionConflictResponseObject)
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
    priceRegionServiceUnavailableResponseObject,
  )
  @Patch('/:priceRegionId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updatePriceRegion(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: PRICE_REGION_ID_PARAMETER }) priceRegionId: string,
    @ValidatedBody() priceRegionUpdate: PriceRegionUpdate,
  ): Promise<PriceRegion> {
    const response: UpdatePriceRegionResponse = await callGrpcUnary(
      this.#priceRegionServiceClient.update.bind(
        this.#priceRegionServiceClient,
      ),
      {
        countryCodes:
          priceRegionUpdate.countryCodes === undefined
            ? undefined
            : { values: priceRegionUpdate.countryCodes },
        currencyCode: priceRegionUpdate.currencyCode,
        id: priceRegionId,
        name: priceRegionUpdate.name,
        pricesIncludeTax: priceRegionUpdate.pricesIncludeTax,
        storeId,
      },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    const priceRegion: PriceRegionMessage | undefined = response.priceRegion;
    const priceRegionCountries: PriceRegionCountry[] =
      await findManyPriceRegionCountries(
        this.#priceRegionCountryServiceClient,
        priceRegion === undefined ? [] : [priceRegion.id],
      );

    return buildHttpPriceRegion(
      priceRegion,
      priceRegionCountries.map(
        (priceRegionCountry: PriceRegionCountry): string =>
          priceRegionCountry.countryCode,
      ),
    );
  }

  async #buildHttpPriceRegions(
    priceRegions: readonly PriceRegionMessage[],
  ): Promise<PriceRegion[]> {
    const priceRegionCountries: PriceRegionCountry[] =
      await findManyPriceRegionCountries(
        this.#priceRegionCountryServiceClient,
        priceRegions.map(
          (priceRegion: PriceRegionMessage): string => priceRegion.id,
        ),
      );

    return priceRegions.map((priceRegion: PriceRegionMessage): PriceRegion =>
      buildHttpPriceRegion(
        priceRegion,
        priceRegionCountries
          .filter(
            (priceRegionCountry: PriceRegionCountry): boolean =>
              priceRegionCountry.regionId === priceRegion.id,
          )
          .map(
            (priceRegionCountry: PriceRegionCountry): string =>
              priceRegionCountry.countryCode,
          ),
      ),
    );
  }
}

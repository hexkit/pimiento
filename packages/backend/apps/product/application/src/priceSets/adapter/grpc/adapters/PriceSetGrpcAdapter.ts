import 'reflect-metadata';

import {
  callGrpcUnary,
  type GrpcErrorDetails,
  type GrpcUnaryMethod,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';
import {
  type CreateManyPriceSetRequest,
  type CreateManyPriceSetResponse,
  type CreatePrice,
  type CreatePriceSet,
  type DeleteManyPriceSetRequest,
  type DeleteManyPriceSetResponse,
  priceErrorDomain,
  PriceErrorReason,
  type PriceSet,
  PriceSetServiceClient,
  type UpdatePriceSetRequest,
  type UpdatePriceSetResponse,
} from '@pimiento/backend-price-currency-grpc';
import { inject, injectable } from 'inversify';

import { CurrencyNotFoundError } from '../../../application/models/CurrencyNotFoundError.js';
import { PriceInvalidError } from '../../../application/models/PriceInvalidError.js';
import { PriceServiceUnavailableError } from '../../../application/models/PriceServiceUnavailableError.js';
import { type PriceSetToCreate } from '../../../application/models/PriceSetToCreate.js';
import { type PriceSetToUpdate } from '../../../application/models/PriceSetToUpdate.js';
import { type PriceToCreate } from '../../../application/models/PriceToCreate.js';
import { type PriceSetOutputPort } from '../../../application/ports/PriceSetOutputPort.js';

const CALL_DEADLINE_MILLISECONDS: number = 5000;

@injectable()
export class PriceSetGrpcAdapter implements PriceSetOutputPort {
  readonly #priceSetServiceClient: PriceSetServiceClient;

  constructor(
    @inject(PriceSetServiceClient)
    priceSetServiceClient: PriceSetServiceClient,
  ) {
    this.#priceSetServiceClient = priceSetServiceClient;
  }

  public async createMany(
    priceSets: readonly PriceSetToCreate[],
  ): Promise<string[]> {
    if (priceSets.length === 0) {
      return [];
    }

    const response: CreateManyPriceSetResponse = await this.#call<
      CreateManyPriceSetRequest,
      CreateManyPriceSetResponse
    >(
      this.#priceSetServiceClient.createMany.bind(this.#priceSetServiceClient),
      {
        priceSets: priceSets.map(
          (priceSet: PriceSetToCreate): CreatePriceSet => ({
            prices: this.#toCreatePrices(priceSet.prices),
          }),
        ),
      },
    );

    return response.priceSets.map((priceSet: PriceSet): string => priceSet.id);
  }

  public async deleteMany(ids: readonly string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    await this.#call<DeleteManyPriceSetRequest, DeleteManyPriceSetResponse>(
      this.#priceSetServiceClient.deleteMany.bind(this.#priceSetServiceClient),
      { ids: [...ids] },
    );
  }

  public async update(priceSet: PriceSetToUpdate): Promise<void> {
    await this.#call<UpdatePriceSetRequest, UpdatePriceSetResponse>(
      this.#priceSetServiceClient.update.bind(this.#priceSetServiceClient),
      {
        id: priceSet.id,
        prices: this.#toCreatePrices(priceSet.prices),
      },
    );
  }

  async #call<TRequest, TResponse>(
    method: GrpcUnaryMethod<TRequest, TResponse>,
    request: TRequest,
  ): Promise<TResponse> {
    try {
      return await callGrpcUnary<TRequest, TResponse>(
        method,
        request,
        CALL_DEADLINE_MILLISECONDS,
      );
    } catch (error: unknown) {
      throw this.#toPriceSetError(error);
    }
  }

  #readReason(error: unknown): string | undefined {
    if (!isGrpcServiceError(error)) {
      return undefined;
    }

    const details: GrpcErrorDetails | undefined = readGrpcErrorDetails(
      error.metadata,
    );

    return details?.domain === priceErrorDomain ? details.reason : undefined;
  }

  #toCreatePrices(prices: readonly PriceToCreate[]): CreatePrice[] {
    return prices.map((price: PriceToCreate): CreatePrice => ({
      currencyCode: price.currencyCode,
      decimals: price.decimals,
      value: price.value,
    }));
  }

  #toPriceSetError(error: unknown): Error {
    switch (this.#readReason(error)) {
      case PriceErrorReason[PriceErrorReason.CURRENCY_NOT_FOUND]:
        return new CurrencyNotFoundError(error);
      case PriceErrorReason[PriceErrorReason.INVALID_PRICE]:
        return new PriceInvalidError(error);
      default:
        return new PriceServiceUnavailableError(error);
    }
  }
}

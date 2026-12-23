import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  type PriceSet,
  PriceSetManagementInputPort,
  type PriceSetToCreate,
  type PriceToCreate,
} from '@pimiento/backend-price-application';
import {
  type CreateManyPriceSetRequest,
  type CreateManyPriceSetResponse,
  type CreatePrice,
  type CreatePriceSet,
  type PriceSet as PriceSetMessage,
  PriceSetServiceService,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { PriceGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/PriceGrpcErrorFilter.js';

@Service(PriceSetServiceService)
@UseErrorFilter(PriceGrpcErrorFilter)
export class PriceSetGrpcService {
  readonly #priceSetManagementInputPort: PriceSetManagementInputPort;

  constructor(
    @inject(PriceSetManagementInputPort)
    priceSetManagementInputPort: PriceSetManagementInputPort,
  ) {
    this.#priceSetManagementInputPort = priceSetManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyPriceSetRequest;
  }): Promise<CreateManyPriceSetResponse> {
    const priceSets: PriceSet[] =
      await this.#priceSetManagementInputPort.createMany(
        call.request.priceSets.map(
          (priceSet: CreatePriceSet): PriceSetToCreate =>
            this.#toPriceSetToCreate(priceSet),
        ),
      );

    return {
      priceSets: priceSets.map((priceSet: PriceSet): PriceSetMessage =>
        this.#toPriceSetMessage(priceSet),
      ),
    };
  }

  #toPriceSetMessage(priceSet: PriceSet): PriceSetMessage {
    return {
      createdAt: priceSet.createdAt,
      id: priceSet.id,
      updatedAt: priceSet.updatedAt,
    };
  }

  #toPriceSetToCreate(priceSet: CreatePriceSet): PriceSetToCreate {
    return {
      prices: priceSet.prices.map((price: CreatePrice): PriceToCreate => ({
        currencyCode: price.currencyCode,
        decimals: price.decimals,
        value: price.value,
      })),
    };
  }
}

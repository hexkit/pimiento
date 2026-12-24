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
  type DeleteManyPriceSetRequest,
  type DeleteManyPriceSetResponse,
  type PriceSet as PriceSetMessage,
  PriceSetServiceService,
  type UpdatePriceSetRequest,
  type UpdatePriceSetResponse,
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

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyPriceSetRequest;
  }): Promise<DeleteManyPriceSetResponse> {
    await this.#priceSetManagementInputPort.deleteMany(call.request.ids);

    return {};
  }

  @RPC('update')
  public async update(call: {
    request: UpdatePriceSetRequest;
  }): Promise<UpdatePriceSetResponse> {
    const priceSet: PriceSet = await this.#priceSetManagementInputPort.update({
      id: call.request.id,
      prices: this.#toPricesToCreate(call.request.prices),
    });

    return {
      priceSet: this.#toPriceSetMessage(priceSet),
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
      prices: this.#toPricesToCreate(priceSet.prices),
    };
  }

  #toPricesToCreate(prices: readonly CreatePrice[]): PriceToCreate[] {
    return prices.map((price: CreatePrice): PriceToCreate => ({
      currencyCode: price.currencyCode,
      decimals: price.decimals,
      value: price.value,
    }));
  }
}

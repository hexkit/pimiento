import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  type CartShippingOption,
  type CartShippingOptionFindQuery,
  CartShippingOptionInputPort,
} from '@pimiento/backend-cart-application';
import {
  type CartShippingOption as CartShippingOptionMessage,
  type CartShippingOptionFindQuery as CartShippingOptionFindQueryMessage,
  CartShippingOptionServiceService,
  type FindManyCartShippingOptionResponse,
  type FindOneCartShippingOptionResponse,
} from '@pimiento/backend-cart-grpc';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { CartGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/CartGrpcErrorFilter.js';

@Service(CartShippingOptionServiceService)
@UseErrorFilter(CartGrpcErrorFilter)
export class CartShippingOptionGrpcService {
  readonly #cartShippingOptionInputPort: CartShippingOptionInputPort;

  constructor(
    @inject(CartShippingOptionInputPort)
    cartShippingOptionInputPort: CartShippingOptionInputPort,
  ) {
    this.#cartShippingOptionInputPort = cartShippingOptionInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: CartShippingOptionFindQueryMessage;
  }): Promise<FindManyCartShippingOptionResponse> {
    const cartShippingOptions: CartShippingOption[] =
      await this.#cartShippingOptionInputPort.findMany(
        this.#toCartShippingOptionFindQuery(call.request),
      );

    return {
      cartShippingOptions: cartShippingOptions.map(
        (cartShippingOption: CartShippingOption): CartShippingOptionMessage =>
          this.#toCartShippingOptionMessage(cartShippingOption),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: CartShippingOptionFindQueryMessage;
  }): Promise<FindOneCartShippingOptionResponse> {
    const cartShippingOption: CartShippingOption | null =
      await this.#cartShippingOptionInputPort.findOne(
        this.#toCartShippingOptionFindQuery(call.request),
      );

    return cartShippingOption === null
      ? {}
      : {
          cartShippingOption:
            this.#toCartShippingOptionMessage(cartShippingOption),
        };
  }

  #toCartShippingOptionFindQuery({
    filters,
    pagination,
  }: CartShippingOptionFindQueryMessage): CartShippingOptionFindQuery {
    return {
      filters: {
        cartId: filters?.cartId ?? '',
        ids: readRepeatedFilter(filters?.ids),
        userId: filters?.userId ?? '',
      },
      pagination:
        pagination === undefined ? undefined : buildPagination(pagination),
    };
  }

  #toCartShippingOptionMessage({
    amount,
    currencyCode,
    id,
    name,
    shippingProfileId,
  }: CartShippingOption): CartShippingOptionMessage {
    return {
      amount: { currencyCode, decimals: amount.decimals, value: amount.value },
      id,
      name,
      shippingProfileId,
    };
  }
}

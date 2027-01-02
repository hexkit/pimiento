import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  type CartFindQuery,
  CartInvalidError,
  CartManagementInputPort,
  type ResolvedCart,
} from '@pimiento/backend-cart-application';
import {
  type AddCartItem,
  type AddCartItemsRequest,
  type AddCartItemsResponse,
  type AddCartShippingMethodRequest,
  type AddCartShippingMethodResponse,
  type CartFindQuery as CartFindQueryMessage,
  type Cart as CartMessage,
  CartServiceService,
  type CompleteCartRequest,
  type CompleteCartResponse,
  type CreateCartRequest,
  type CreateCartResponse,
  type DeleteCartItemRequest,
  type DeleteCartItemResponse,
  type DeleteCartShippingMethodRequest,
  type DeleteCartShippingMethodResponse,
  type FindManyCartResponse,
  type FindOneCartResponse,
  type UpdateCartItemRequest,
  type UpdateCartItemResponse,
  type UpdateCartRequest,
  type UpdateCartResponse,
} from '@pimiento/backend-cart-grpc';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { CartGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/CartGrpcErrorFilter.js';
import { buildCartAddressChange } from '../calculations/buildCartAddressChange.js';
import { buildCartMessage } from '../calculations/buildCartMessage.js';

@Service(CartServiceService)
@UseErrorFilter(CartGrpcErrorFilter)
export class CartGrpcService {
  readonly #cartManagementInputPort: CartManagementInputPort;

  constructor(
    @inject(CartManagementInputPort)
    cartManagementInputPort: CartManagementInputPort,
  ) {
    this.#cartManagementInputPort = cartManagementInputPort;
  }

  @RPC('addItems')
  public async addItems(call: {
    request: AddCartItemsRequest;
  }): Promise<AddCartItemsResponse> {
    await this.#cartManagementInputPort.addItems({
      cartId: call.request.cartId,
      expectedCountryCode: call.request.expectedCountryCode,
      items: call.request.items.map((item: AddCartItem): AddCartItem => ({
        productVariantId: item.productVariantId,
        quantity: item.quantity,
      })),
      userId: call.request.userId,
    });

    return {};
  }

  @RPC('addShippingMethod')
  public async addShippingMethod(call: {
    request: AddCartShippingMethodRequest;
  }): Promise<AddCartShippingMethodResponse> {
    await this.#cartManagementInputPort.addShippingMethod({
      cartId: call.request.cartId,
      shippingOptionId: call.request.shippingOptionId,
      userId: call.request.userId,
    });

    return {};
  }

  @RPC('complete')
  public async complete(call: {
    request: CompleteCartRequest;
  }): Promise<CompleteCartResponse> {
    if (call.request.expectedAmount === undefined) {
      throw new CartInvalidError();
    }

    await this.#cartManagementInputPort.complete({
      expectedAmount: {
        currencyCode: call.request.expectedAmount.currencyCode,
        decimals: call.request.expectedAmount.decimals,
        value: call.request.expectedAmount.value,
      },
      id: call.request.id,
      userId: call.request.userId,
    });

    return {};
  }

  @RPC('create')
  public async create(call: {
    request: CreateCartRequest;
  }): Promise<CreateCartResponse> {
    const cart: ResolvedCart = await this.#cartManagementInputPort.create({
      countryCode: call.request.countryCode,
      storeId: call.request.storeId,
      userId: call.request.userId,
    });

    return { cart: buildCartMessage(cart) };
  }

  @RPC('deleteItem')
  public async deleteItem(call: {
    request: DeleteCartItemRequest;
  }): Promise<DeleteCartItemResponse> {
    await this.#cartManagementInputPort.deleteItem({
      cartId: call.request.cartId,
      id: call.request.id,
      userId: call.request.userId,
    });

    return {};
  }

  @RPC('deleteShippingMethod')
  public async deleteShippingMethod(call: {
    request: DeleteCartShippingMethodRequest;
  }): Promise<DeleteCartShippingMethodResponse> {
    await this.#cartManagementInputPort.deleteShippingMethod({
      cartId: call.request.cartId,
      id: call.request.id,
      userId: call.request.userId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: CartFindQueryMessage;
  }): Promise<FindManyCartResponse> {
    const carts: ResolvedCart[] = await this.#cartManagementInputPort.findMany(
      this.#toCartFindQuery(call.request),
    );

    return {
      carts: carts.map((cart: ResolvedCart): CartMessage =>
        buildCartMessage(cart),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: CartFindQueryMessage;
  }): Promise<FindOneCartResponse> {
    const cart: ResolvedCart | null =
      await this.#cartManagementInputPort.findOne(
        this.#toCartFindQuery(call.request),
      );

    return cart === null ? {} : { cart: buildCartMessage(cart) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateCartRequest;
  }): Promise<UpdateCartResponse> {
    await this.#cartManagementInputPort.update({
      billingAddress: buildCartAddressChange(call.request.billingAddress),
      countryCode: call.request.countryCode,
      id: call.request.id,
      shippingAddress: buildCartAddressChange(call.request.shippingAddress),
      userId: call.request.userId,
    });

    return {};
  }

  @RPC('updateItem')
  public async updateItem(call: {
    request: UpdateCartItemRequest;
  }): Promise<UpdateCartItemResponse> {
    await this.#cartManagementInputPort.updateItem({
      cartId: call.request.cartId,
      id: call.request.id,
      quantity: call.request.quantity,
      userId: call.request.userId,
    });

    return {};
  }

  #toCartFindQuery(query: CartFindQueryMessage): CartFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        isCompleted: query.filters?.isCompleted,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        userIds: readRepeatedFilter(query.filters?.userIds),
      },
      pagination: buildPagination(query.pagination ?? {}),
    };
  }
}

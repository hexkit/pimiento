import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { CountryCurrencyFindQuery } from '../../../prices/application/models/CountryCurrencyFindQuery.js';
import { type CountryCurrency } from '../../../prices/domain/models/CountryCurrency.js';
import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { resolveNewCart } from '../../domain/calculations/resolveNewCart.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { AddCartItemsCommand } from '../models/AddCartItemsCommand.js';
import { AddCartShippingMethodCommand } from '../models/AddCartShippingMethodCommand.js';
import { CartFindQuery } from '../models/CartFindQuery.js';
import { type CartItemsToAdd } from '../models/CartItemsToAdd.js';
import { type CartItemToAdd } from '../models/CartItemToAdd.js';
import { type CartShippingMethodToAdd } from '../models/CartShippingMethodToAdd.js';
import { type CartToCreate } from '../models/CartToCreate.js';
import { CompleteCartCommand } from '../models/CompleteCartCommand.js';
import { CreateCartCommand } from '../models/CreateCartCommand.js';
import { DeleteCartItemCommand } from '../models/DeleteCartItemCommand.js';
import { DeleteCartShippingMethodCommand } from '../models/DeleteCartShippingMethodCommand.js';
import { UpdateCartCommand } from '../models/UpdateCartCommand.js';
import { UpdateCartItemCommand } from '../models/UpdateCartItemCommand.js';

@injectable()
export class CartManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
  }

  public async addItems({
    cartId,
    expectedCountryCode,
    items,
    userId,
  }: CartItemsToAdd): Promise<void> {
    await this.#commandBus.send(
      new AddCartItemsCommand({
        cartId,
        expectedCountryCode,
        items: items.map((item: Omit<CartItemToAdd, 'id'>): CartItemToAdd => ({
          id: this.#uuidV4Generator.generate(),
          productVariantId: item.productVariantId,
          quantity: item.quantity,
        })),
        userId,
      }),
    );
  }

  public async addShippingMethod(
    shippingMethod: CartShippingMethodToAdd,
  ): Promise<void> {
    await this.#commandBus.send(
      new AddCartShippingMethodCommand({
        ...shippingMethod,
        id: this.#uuidV4Generator.generate(),
      }),
    );
  }

  public async complete(properties: CompleteCartCommand): Promise<void> {
    await this.#commandBus.send(new CompleteCartCommand(properties));
  }

  /**
   * Finds all that the answer needs before the cart is stored, so nothing can
   * fail afterwards and leave a cart that the caller does not know.
   */
  public async create({
    countryCode,
    storeId,
    userId,
  }: CartToCreate): Promise<ResolvedCart> {
    const deadline: Date = buildDeadline();
    const currency: CountryCurrency | null =
      await this.#queryBus.send<CountryCurrency | null>(
        new CountryCurrencyFindQuery({
          deadline,
          filters: { countryCode, storeId: storeId.toLowerCase() },
        }),
      );
    const command: CreateCartCommand = new CreateCartCommand({
      countryCode,
      createdAt: new Date(),
      currency,
      deadline,
      id: this.#uuidV4Generator.generate(),
      storeId: storeId.toLowerCase(),
      userId: userId.toLowerCase(),
    });

    await this.#commandBus.send(command);

    return resolveNewCart(command);
  }

  public async deleteItem(properties: DeleteCartItemCommand): Promise<void> {
    await this.#commandBus.send(new DeleteCartItemCommand(properties));
  }

  public async deleteShippingMethod(
    properties: DeleteCartShippingMethodCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteCartShippingMethodCommand(properties),
    );
  }

  public async findMany(properties: CartFindQuery): Promise<ResolvedCart[]> {
    return this.#queryBus.send<ResolvedCart[]>(new CartFindQuery(properties));
  }

  public async findOne(
    properties: CartFindQuery,
  ): Promise<ResolvedCart | null> {
    const [cart]: ResolvedCart[] = await this.findMany(properties);

    return cart ?? null;
  }

  public async update(properties: UpdateCartCommand): Promise<void> {
    await this.#commandBus.send(new UpdateCartCommand(properties));
  }

  public async updateItem(properties: UpdateCartItemCommand): Promise<void> {
    await this.#commandBus.send(new UpdateCartItemCommand(properties));
  }
}

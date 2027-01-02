import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import {
  type CartAddressType,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type TaxLine } from '../../../../taxes/domain/models/TaxLine.js';
import { UserNotFoundError } from '../../../../userEntityRefs/application/models/UserNotFoundError.js';
import { CartAlreadyCompletedError } from '../../../application/models/CartAlreadyCompletedError.js';
import { CartAlreadyOpenError } from '../../../application/models/CartAlreadyOpenError.js';
import { CartChangedError } from '../../../application/models/CartChangedError.js';
import { type CartChanges } from '../../../application/models/CartChanges.js';
import { CartCountryChangedError } from '../../../application/models/CartCountryChangedError.js';
import { type CartFindQuery } from '../../../application/models/CartFindQuery.js';
import { CartItemNotFoundError } from '../../../application/models/CartItemNotFoundError.js';
import { type CartItemSnapshot } from '../../../application/models/CartItemSnapshot.js';
import { CartLimitReachedError } from '../../../application/models/CartLimitReachedError.js';
import { CartNotFoundError } from '../../../application/models/CartNotFoundError.js';
import { type CartOwnership } from '../../../application/models/CartOwnership.js';
import { CartPersistenceUnavailableError } from '../../../application/models/CartPersistenceUnavailableError.js';
import { CartShippingMethodNotFoundError } from '../../../application/models/CartShippingMethodNotFoundError.js';
import { type CartShippingMethodSnapshot } from '../../../application/models/CartShippingMethodSnapshot.js';
import { type CartToFill } from '../../../application/models/CartToFill.js';
import { type CreateCartCommand } from '../../../application/models/CreateCartCommand.js';
import { type DeleteCartItemCommand } from '../../../application/models/DeleteCartItemCommand.js';
import { type DeleteCartShippingMethodCommand } from '../../../application/models/DeleteCartShippingMethodCommand.js';
import { type UpdateCartItemCommand } from '../../../application/models/UpdateCartItemCommand.js';
import { type CartPersistenceOutputPort } from '../../../application/ports/CartPersistenceOutputPort.js';
import {
  MAXIMUM_CART_ITEM_QUANTITY,
  MAXIMUM_CART_ITEMS,
} from '../../../domain/data/cartLimits.js';
import { type Cart } from '../../../domain/models/Cart.js';
import { type CartAddress } from '../../../domain/models/CartAddress.js';
import { type ResolvedCart } from '../../../domain/models/ResolvedCart.js';
import { type ResolvedCartItem } from '../../../domain/models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../../../domain/models/ResolvedCartShippingMethod.js';
import { CartWhereInputFromFindFiltersBuilder } from '../builders/CartWhereInputFromFindFiltersBuilder.js';
import { buildCart } from '../calculations/buildCart.js';
import { type CartWithRelations } from '../models/CartWithRelations.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const UNIQUE_CONSTRAINT_ERROR_CODE: string = 'P2002';
const USER_FOREIGN_KEY_CONSTRAINT: string = 'Cart_user_id_fkey';

interface DriverAdapterForeignKeyError {
  cause?: { constraint?: { index?: unknown } };
}

interface CartToChange extends CartToFill {
  /** The version that was read, when the change depends on it. */
  readonly version?: number;
}

@injectable()
export class CartPersistencePrismaAdapter implements CartPersistenceOutputPort {
  readonly #cartWhereInputBuilder: CartWhereInputFromFindFiltersBuilder =
    new CartWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async addItems(
    { expectedCountryCode, id, userId }: CartToFill,
    items: readonly CartItemSnapshot[],
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { expectedCountryCode, id, userId },
      {},
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        await transaction.$executeRaw`INSERT INTO "CartItem" ("id", "cart_id", "product_id", "product_variant_id", "quantity", "product_title", "variant_title", "thumbnail", "updated_at") VALUES ${Prisma.join(
          items.map(
            (item: CartItemSnapshot): Prisma.Sql =>
              Prisma.sql`(${item.id}::uuid, ${id}::uuid, ${item.productId}::uuid, ${item.productVariantId}::uuid, ${item.quantity}, ${item.productTitle}, ${item.variantTitle}, ${item.thumbnail}, CURRENT_TIMESTAMP)`,
          ),
        )} ON CONFLICT ("cart_id", "product_variant_id") DO UPDATE SET "quantity" = "CartItem"."quantity" + EXCLUDED."quantity", "product_id" = EXCLUDED."product_id", "product_title" = EXCLUDED."product_title", "variant_title" = EXCLUDED."variant_title", "thumbnail" = EXCLUDED."thumbnail", "updated_at" = EXCLUDED."updated_at"`;

        await this.#assertItemLimits(transaction, id);
      },
    );
  }

  public async addShippingMethod(
    { id, userId }: CartOwnership,
    shippingMethod: CartShippingMethodSnapshot,
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { id, userId },
      {},
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        await transaction.cartShippingMethod.upsert({
          create: {
            cart_id: id,
            id: shippingMethod.id,
            name: shippingMethod.name,
            shipping_option_id: shippingMethod.shippingOptionId,
            shipping_profile_id: shippingMethod.shippingProfileId,
          },
          update: {
            name: shippingMethod.name,
            shipping_option_id: shippingMethod.shippingOptionId,
          },
          where: {
            cart_id_shipping_profile_id: {
              cart_id: id,
              shipping_profile_id: shippingMethod.shippingProfileId,
            },
          },
        });
      },
    );
  }

  public async complete(
    cart: ResolvedCart,
    completedAt: Date,
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { id: cart.id, userId: cart.userId, version: cart.version },
      {
        completed_at: completedAt,
        currency_code: cart.currency?.code ?? null,
        currency_digits: cart.currency?.decimalDigits ?? null,
        prices_include_tax: cart.pricesIncludeTax,
        taxed_on: cart.taxedOn === null ? null : new Date(cart.taxedOn),
        total_value: cart.total?.value ?? null,
      },
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        await this.#fixItems(transaction, cart);
        await this.#fixShippingMethods(transaction, cart);
        await this.#createTaxLines(transaction, cart);
      },
    );
  }

  public async create(command: CreateCartCommand): Promise<void> {
    try {
      await this.#commitBefore(
        command.deadline,
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await transaction.cart.create({
            data: {
              country_code: command.countryCode,
              created_at: command.createdAt,
              id: command.id,
              store_id: command.storeId,
              updated_at: command.createdAt,
              user_id: command.userId,
            },
          });
        },
      );
    } catch (error: unknown) {
      throw this.#toCreationError(error);
    }
  }

  public async deleteItem(
    command: DeleteCartItemCommand,
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { id: command.cartId, userId: command.userId },
      {},
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        const { count }: Prisma.BatchPayload =
          await transaction.cartItem.deleteMany({
            where: { cart_id: command.cartId, id: command.id },
          });

        if (count === 0) {
          throw new CartItemNotFoundError();
        }
      },
    );
  }

  public async deleteShippingMethod(
    command: DeleteCartShippingMethodCommand,
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { id: command.cartId, userId: command.userId },
      {},
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        const { count }: Prisma.BatchPayload =
          await transaction.cartShippingMethod.deleteMany({
            where: { cart_id: command.cartId, id: command.id },
          });

        if (count === 0) {
          throw new CartShippingMethodNotFoundError();
        }
      },
    );
  }

  public async findMany(query: CartFindQuery): Promise<Cart[]> {
    let carts: CartWithRelations[];

    try {
      carts = await this.#prismaClient.cart.findMany({
        ...buildPageArgs(query.pagination),
        include: {
          addresses: true,
          items: { orderBy: [{ created_at: 'asc' }, { id: 'asc' }] },
          shippingMethods: { orderBy: [{ created_at: 'asc' }, { id: 'asc' }] },
          taxLines: { orderBy: [{ id: 'asc' }] },
        },
        orderBy: [{ created_at: 'desc' }, { id: 'asc' }],
        where: this.#cartWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return carts.map(buildCart);
  }

  public async findOne(query: CartFindQuery): Promise<Cart | null> {
    return (await this.findMany(query))[0] ?? null;
  }

  public async update(
    { id, userId, version }: Cart,
    changes: CartChanges,
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { id, userId, version },
      changes.countryCode === undefined
        ? {}
        : { country_code: changes.countryCode },
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        await this.#setAddress(
          transaction,
          id,
          'billing',
          changes.billingAddress,
        );
        await this.#setAddress(
          transaction,
          id,
          'shipping',
          changes.shippingAddress,
        );
      },
    );
  }

  public async updateItem(
    command: UpdateCartItemCommand,
    deadline: Date,
  ): Promise<void> {
    await this.#change(
      deadline,
      { id: command.cartId, userId: command.userId },
      {},
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        const { count }: Prisma.BatchPayload =
          await transaction.cartItem.updateMany({
            data: { quantity: command.quantity },
            where: { cart_id: command.cartId, id: command.id },
          });

        if (count === 0) {
          throw new CartItemNotFoundError();
        }
      },
    );
  }

  #assertAhead(deadline: Date): void {
    if (calculateRemainingMilliseconds(deadline) === 0) {
      throw new CartPersistenceUnavailableError();
    }
  }

  async #assertItemLimits(
    transaction: Prisma.TransactionClient,
    cartId: string,
  ): Promise<void> {
    const [itemCount, tooLargeItemCount]: [number, number] = [
      await transaction.cartItem.count({ where: { cart_id: cartId } }),
      await transaction.cartItem.count({
        where: {
          cart_id: cartId,
          quantity: { gt: MAXIMUM_CART_ITEM_QUANTITY },
        },
      }),
    ];

    if (itemCount > MAXIMUM_CART_ITEMS || tooLargeItemCount > 0) {
      throw new CartLimitReachedError();
    }
  }

  /**
   * The first statement locks the cart, so its changes run one after another
   * and none reaches a completed cart.
   */
  async #change(
    deadline: Date,
    cart: CartToChange,
    data: Prisma.CartUpdateManyMutationInput,
    changeRelations: (transaction: Prisma.TransactionClient) => Promise<void>,
  ): Promise<void> {
    try {
      await this.#commitBefore(
        deadline,
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          const { count }: Prisma.BatchPayload =
            await transaction.cart.updateMany({
              data: { ...data, version: { increment: 1 } },
              where: {
                completed_at: null,
                id: cart.id,
                user_id: cart.userId,
                ...(cart.expectedCountryCode === undefined
                  ? {}
                  : { country_code: cart.expectedCountryCode }),
                ...(cart.version === undefined
                  ? {}
                  : { version: cart.version }),
              },
            });

          if (count === 0) {
            throw await this.#findRefusal(transaction, cart);
          }

          await changeRelations(transaction);
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  /** The caller is told that the write failed once the deadline has passed. */
  async #commitBefore(
    deadline: Date,
    write: (transaction: Prisma.TransactionClient) => Promise<void>,
  ): Promise<void> {
    this.#assertAhead(deadline);

    const remainingMilliseconds: number =
      calculateRemainingMilliseconds(deadline);

    await this.#prismaClient.$transaction(
      async (transaction: Prisma.TransactionClient): Promise<void> => {
        await write(transaction);

        this.#assertAhead(deadline);
      },
      { maxWait: remainingMilliseconds, timeout: remainingMilliseconds },
    );
  }

  async #createTaxLines(
    transaction: Prisma.TransactionClient,
    cart: ResolvedCart,
  ): Promise<void> {
    await transaction.cartTaxLine.createMany({
      data: (cart.taxLines ?? []).map(
        (taxLine: TaxLine): Prisma.CartTaxLineCreateManyInput => ({
          amount_decimals: taxLine.amount.decimals,
          amount_value: taxLine.amount.value,
          cart_id: cart.id,
          cart_item_id: taxLine.itemId,
          cart_shipping_method_id: taxLine.shippingMethodId,
          effect: taxLine.effect,
          is_included: taxLine.isIncluded,
          name: taxLine.name,
          rate_decimals: taxLine.rate?.decimals ?? null,
          rate_value: taxLine.rate?.value ?? null,
          tax_id: taxLine.taxId,
          tax_rule_id: taxLine.taxRuleId,
          taxable_amount_value: taxLine.taxableAmount.value,
          untaxed_category: taxLine.untaxed?.category ?? null,
          untaxed_reason: taxLine.untaxed?.reason ?? null,
          untaxed_reason_code: taxLine.untaxed?.reasonCode ?? null,
        }),
      ),
    });
  }

  async #findRefusal(
    transaction: Prisma.TransactionClient,
    { expectedCountryCode, id, userId }: CartToChange,
  ): Promise<Error> {
    const cart: { completed_at: Date | null; country_code: string } | null =
      await transaction.cart.findFirst({
        select: { completed_at: true, country_code: true },
        where: { id, user_id: userId },
      });

    if (cart === null) {
      return new CartNotFoundError();
    }

    if (cart.completed_at !== null) {
      return new CartAlreadyCompletedError();
    }

    return expectedCountryCode !== undefined &&
      expectedCountryCode !== cart.country_code
      ? new CartCountryChangedError()
      : new CartChangedError();
  }

  async #fixItems(
    transaction: Prisma.TransactionClient,
    cart: ResolvedCart,
  ): Promise<void> {
    await transaction.$executeRaw`UPDATE "CartItem" SET "product_id" = "fixed"."product_id", "product_title" = "fixed"."product_title", "variant_title" = "fixed"."variant_title", "thumbnail" = "fixed"."thumbnail", "sku" = "fixed"."sku", "shipping_profile_id" = "fixed"."shipping_profile_id", "unit_price_value" = "fixed"."unit_price_value", "unit_price_decimals" = "fixed"."unit_price_decimals", "updated_at" = CURRENT_TIMESTAMP FROM (VALUES ${Prisma.join(
      cart.items.map(
        (item: ResolvedCartItem): Prisma.Sql =>
          Prisma.sql`(${item.id}::uuid, ${item.productId}::uuid, ${item.productTitle}::text, ${item.variantTitle}::text, ${item.thumbnail}::text, ${item.sku}::text, ${item.shippingProfileId}::uuid, ${item.unitPrice?.value ?? null}::bigint, ${item.unitPrice?.decimals ?? null}::integer)`,
      ),
    )}) AS "fixed"("id", "product_id", "product_title", "variant_title", "thumbnail", "sku", "shipping_profile_id", "unit_price_value", "unit_price_decimals") WHERE "CartItem"."id" = "fixed"."id" AND "CartItem"."cart_id" = ${cart.id}::uuid`;
  }

  async #fixShippingMethods(
    transaction: Prisma.TransactionClient,
    cart: ResolvedCart,
  ): Promise<void> {
    await transaction.$executeRaw`UPDATE "CartShippingMethod" SET "name" = "fixed"."name", "amount_value" = "fixed"."amount_value", "amount_decimals" = "fixed"."amount_decimals", "stock_location_id" = "fixed"."stock_location_id", "origin_country_code" = "fixed"."origin_country_code", "origin_province_code" = "fixed"."origin_province_code", "origin_city" = "fixed"."origin_city", "origin_postal_code" = "fixed"."origin_postal_code", "updated_at" = CURRENT_TIMESTAMP FROM (VALUES ${Prisma.join(
      cart.shippingMethods.map(
        (shippingMethod: ResolvedCartShippingMethod): Prisma.Sql =>
          Prisma.sql`(${shippingMethod.id}::uuid, ${shippingMethod.name}::text, ${shippingMethod.amount?.value ?? null}::bigint, ${shippingMethod.amount?.decimals ?? null}::integer, ${shippingMethod.stockLocationId}::uuid, ${shippingMethod.originAddress?.countryCode ?? null}::text, ${shippingMethod.originAddress?.provinceCode ?? null}::text, ${shippingMethod.originAddress?.city ?? null}::text, ${shippingMethod.originAddress?.postalCode ?? null}::text)`,
      ),
    )}) AS "fixed"("id", "name", "amount_value", "amount_decimals", "stock_location_id", "origin_country_code", "origin_province_code", "origin_city", "origin_postal_code") WHERE "CartShippingMethod"."id" = "fixed"."id" AND "CartShippingMethod"."cart_id" = ${cart.id}::uuid`;
  }

  #isUserForeignKeyError(error: Prisma.PrismaClientKnownRequestError): boolean {
    const driverAdapterError: DriverAdapterForeignKeyError | undefined = error
      .meta?.['driverAdapterError'] as DriverAdapterForeignKeyError | undefined;

    return (
      driverAdapterError?.cause?.constraint?.index ===
      USER_FOREIGN_KEY_CONSTRAINT
    );
  }

  async #setAddress(
    transaction: Prisma.TransactionClient,
    cartId: string,
    type: CartAddressType,
    address: CartAddress | null | undefined,
  ): Promise<void> {
    if (address === undefined) {
      return;
    }

    if (address === null) {
      await transaction.cartAddress.deleteMany({
        where: { cart_id: cartId, type },
      });

      return;
    }

    const columns: Omit<
      Prisma.CartAddressUncheckedCreateInput,
      'cart_id' | 'type'
    > = {
      address_1: address.address1,
      address_2: address.address2,
      city: address.city,
      company: address.company,
      country_code: address.countryCode,
      first_name: address.firstName,
      last_name: address.lastName,
      phone: address.phone,
      postal_code: address.postalCode,
      province_code: address.provinceCode,
    };

    await transaction.cartAddress.upsert({
      create: { ...columns, cart_id: cartId, type },
      update: columns,
      where: { cart_id_type: { cart_id: cartId, type } },
    });
  }

  #toCreationError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === UNIQUE_CONSTRAINT_ERROR_CODE) {
        return new CartAlreadyOpenError(error);
      }

      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return this.#isUserForeignKeyError(error)
          ? new UserNotFoundError(error)
          : new StoreNotFoundError(error);
      }
    }

    return this.#toPersistenceError(error);
  }

  #toPersistenceError(error: unknown): unknown {
    return isPrismaUnavailableError(error)
      ? new CartPersistenceUnavailableError(error)
      : error;
  }
}

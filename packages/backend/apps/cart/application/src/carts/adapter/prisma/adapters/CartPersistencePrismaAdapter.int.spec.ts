import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { StockLocationFixtures } from '../../../../fulfillment/application/fixtures/StockLocationFixtures.js';
import { type FulfillmentDirectoryOutputPort } from '../../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import {
  type Prisma,
  PrismaClient,
} from '../../../../generated/prisma/client.js';
import { PriceFixtures } from '../../../../prices/application/fixtures/PriceFixtures.js';
import { type CountryCurrencyFinder } from '../../../../prices/application/services/CountryCurrencyFinder.js';
import { type PriceFinder } from '../../../../prices/application/services/PriceFinder.js';
import { type CatalogItemFinder } from '../../../../productCatalog/application/services/CatalogItemFinder.js';
import { StoreEntityRefPersistencePrismaAdapter } from '../../../../storeEntityRefs/adapter/prisma/adapters/StoreEntityRefPersistencePrismaAdapter.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxFixtures } from '../../../../taxes/application/fixtures/TaxFixtures.js';
import { type TaxCalculationOutputPort } from '../../../../taxes/application/ports/TaxCalculationOutputPort.js';
import { TaxEffect } from '../../../../taxes/domain/models/TaxEffect.js';
import { type TaxLine } from '../../../../taxes/domain/models/TaxLine.js';
import { UntaxedCategory } from '../../../../taxes/domain/models/UntaxedCategory.js';
import { UserEntityRefPersistencePrismaAdapter } from '../../../../userEntityRefs/adapter/prisma/adapters/UserEntityRefPersistencePrismaAdapter.js';
import { UserNotFoundError } from '../../../../userEntityRefs/application/models/UserNotFoundError.js';
import { CartAddressFixtures } from '../../../application/fixtures/CartAddressFixtures.js';
import { CartAlreadyCompletedError } from '../../../application/models/CartAlreadyCompletedError.js';
import { CartAlreadyOpenError } from '../../../application/models/CartAlreadyOpenError.js';
import { CartChangedError } from '../../../application/models/CartChangedError.js';
import { CartCountryChangedError } from '../../../application/models/CartCountryChangedError.js';
import { type CartFindFilters } from '../../../application/models/CartFindFilters.js';
import { CartItemNotFoundError } from '../../../application/models/CartItemNotFoundError.js';
import { type CartItemSnapshot } from '../../../application/models/CartItemSnapshot.js';
import { CartLimitReachedError } from '../../../application/models/CartLimitReachedError.js';
import { CartNotFoundError } from '../../../application/models/CartNotFoundError.js';
import { CartPersistenceUnavailableError } from '../../../application/models/CartPersistenceUnavailableError.js';
import { CartShippingMethodNotFoundError } from '../../../application/models/CartShippingMethodNotFoundError.js';
import { type CartShippingMethodSnapshot } from '../../../application/models/CartShippingMethodSnapshot.js';
import { CartResolver } from '../../../application/services/CartResolver.js';
import { TaxedCartResolver } from '../../../application/services/TaxedCartResolver.js';
import { sumTaxLines } from '../../../domain/calculations/sumTaxLines.js';
import { type Cart } from '../../../domain/models/Cart.js';
import { type CartItem } from '../../../domain/models/CartItem.js';
import { type CartShippingMethod } from '../../../domain/models/CartShippingMethod.js';
import { type ResolvedCart } from '../../../domain/models/ResolvedCart.js';
import { type ResolvedCartItem } from '../../../domain/models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../../../domain/models/ResolvedCartShippingMethod.js';
import { CartPersistencePrismaAdapter } from './CartPersistencePrismaAdapter.js';

const COMPLETED_AT_FIXTURE: Date = new Date('2026-12-31T10:00:00.000Z');
const LOCK_MILLISECONDS: number = 600;
const RACE_ROUNDS: number = 20;
const SHORT_MILLISECONDS: number = 200;
const UNCHANGED: {
  billingAddress: undefined;
  countryCode: undefined;
  shippingAddress: undefined;
} = {
  billingAddress: undefined,
  countryCode: undefined,
  shippingAddress: undefined,
};

interface RaceOutcome {
  readonly isAdditionRefused: boolean;
  readonly isCompleted: boolean;
  readonly isCompletionRefused: boolean;
  readonly itemCount: number;
}

const ALLOWED_RACE_OUTCOMES: RaceOutcome[] = [
  {
    isAdditionRefused: true,
    isCompleted: true,
    isCompletionRefused: false,
    itemCount: 1,
  },
  {
    isAdditionRefused: false,
    isCompleted: false,
    isCompletionRefused: true,
    itemCount: 2,
  },
];

/** Far enough for a slow machine. */
function buildLaterDate(): Date {
  return new Date(Date.now() + 30_000);
}

function buildItemSnapshot(
  properties: Partial<CartItemSnapshot> = {},
): CartItemSnapshot {
  return {
    id: randomUUID(),
    productId: randomUUID(),
    productTitle: 'Stored product',
    productVariantId: randomUUID(),
    quantity: 1,
    thumbnail: null,
    variantTitle: 'Stored variant',
    ...properties,
  };
}

function buildShippingMethodSnapshot(
  properties: Partial<CartShippingMethodSnapshot> = {},
): CartShippingMethodSnapshot {
  return {
    id: randomUUID(),
    name: 'Standard',
    shippingOptionId: randomUUID(),
    shippingProfileId: randomUUID(),
    ...properties,
  };
}

function buildItemTaxLine(itemId: string): TaxLine {
  return {
    ...TaxFixtures.anyItemLine,
    itemId,
    rate: null,
    untaxed: {
      category: UntaxedCategory.export,
      reason: 'Export outside the EU',
      reasonCode: 'VATEX-EU-G',
    },
  };
}

function resolve(cart: Cart, shippingProfileId: string): ResolvedCart {
  const taxLines: TaxLine[] = [
    ...cart.items.map(({ id }: CartItem): TaxLine => buildItemTaxLine(id)),
    ...cart.shippingMethods.map(({ id }: CartShippingMethod): TaxLine => ({
      ...TaxFixtures.anyShippingMethodLine,
      shippingMethodId: id,
    })),
    {
      ...TaxFixtures.anyItemLine,
      effect: TaxEffect.withhold,
      itemId: null,
      name: 'Order fee',
      rate: null,
    },
  ];

  return {
    ...cart,
    currency: { code: 'eur', decimalDigits: 2 },
    issues: [],
    items: cart.items.map((item: CartItem): ResolvedCartItem => ({
      ...item,
      issues: [],
      productTitle: 'Current product',
      shippingProfileId,
      sku: null,
      subtotal: { decimals: 2, value: 1050n },
      taxClassId: null,
      thumbnail: 'https://example.com/current.png',
      unitPrice: { decimals: 3, value: 10500n },
      variantTitle: 'Current variant',
    })),
    itemsSubtotal: { decimals: 2, value: 1050n },
    pricesIncludeTax: true,
    shippingMethods: cart.shippingMethods.map(
      (shippingMethod: CartShippingMethod): ResolvedCartShippingMethod => ({
        ...shippingMethod,
        amount: { decimals: 2, value: 495n },
        issues: [],
        name: 'Current option',
        originAddress: StockLocationFixtures.any.address,
        stockLocationId: StockLocationFixtures.any.id,
      }),
    ),
    shippingSubtotal: { decimals: 2, value: 495n },
    taxedOn: '2026-12-31',
    taxes: sumTaxLines(taxLines),
    taxLines,
    total: { decimals: 2, value: 1545n },
  };
}

async function captureError(operation: Promise<unknown>): Promise<unknown> {
  return operation.then(
    (): undefined => undefined,
    (error: unknown): unknown => error,
  );
}

describe(CartPersistencePrismaAdapter, () => {
  let cartPersistencePrismaAdapter: CartPersistencePrismaAdapter;
  let prismaClient: PrismaClient;
  let storeEntityRefPersistencePrismaAdapter: StoreEntityRefPersistencePrismaAdapter;
  let userEntityRefPersistencePrismaAdapter: UserEntityRefPersistencePrismaAdapter;

  async function createCart(
    properties: { storeId?: string; userId?: string } = {},
  ): Promise<Cart> {
    const id: string = randomUUID();
    const storeId: string = properties.storeId ?? randomUUID();
    const userId: string = properties.userId ?? randomUUID();

    await storeEntityRefPersistencePrismaAdapter.add([storeId]);
    await userEntityRefPersistencePrismaAdapter.add([userId]);
    await cartPersistencePrismaAdapter.create({
      countryCode: 'ES',
      createdAt: new Date(),
      currency: PriceFixtures.anyCurrency,
      deadline: buildLaterDate(),
      id,
      storeId,
      userId,
    });

    return readCart(id);
  }

  async function findCarts(filters: CartFindFilters): Promise<Cart[]> {
    return cartPersistencePrismaAdapter.findMany({
      filters,
      pagination: { page: 1, pageSize: 10 },
    });
  }

  async function readCart(id: string): Promise<Cart> {
    const [cart]: Cart[] = await findCarts({ ids: [id] });

    if (cart === undefined) {
      throw new Error('Expected a cart');
    }

    return cart;
  }

  async function completeCart(cart: Cart): Promise<Cart> {
    await cartPersistencePrismaAdapter.addItems(
      cart,
      [buildItemSnapshot()],
      buildLaterDate(),
    );
    await cartPersistencePrismaAdapter.addShippingMethod(
      cart,
      buildShippingMethodSnapshot(),
      buildLaterDate(),
    );
    await cartPersistencePrismaAdapter.complete(
      resolve(await readCart(cart.id), randomUUID()),
      COMPLETED_AT_FIXTURE,
      buildLaterDate(),
    );

    return readCart(cart.id);
  }

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    cartPersistencePrismaAdapter = new CartPersistencePrismaAdapter(
      prismaClient,
    );
    storeEntityRefPersistencePrismaAdapter =
      new StoreEntityRefPersistencePrismaAdapter(prismaClient);
    userEntityRefPersistencePrismaAdapter =
      new UserEntityRefPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('.create', () => {
    describe('having two creations for one user and store', () => {
      describe('when both run at once, many times', () => {
        let errors: unknown[];

        beforeAll(async () => {
          const rounds: unknown[][] = await Promise.all(
            Array.from(
              { length: RACE_ROUNDS },
              async (): Promise<unknown[]> => {
                const storeId: string = randomUUID();
                const userId: string = randomUUID();

                await storeEntityRefPersistencePrismaAdapter.add([storeId]);
                await userEntityRefPersistencePrismaAdapter.add([userId]);

                return Promise.all(
                  [randomUUID(), randomUUID()].map(
                    async (id: string): Promise<unknown> =>
                      captureError(
                        cartPersistencePrismaAdapter.create({
                          countryCode: 'ES',
                          createdAt: new Date(),
                          currency: PriceFixtures.anyCurrency,
                          deadline: buildLaterDate(),
                          id,
                          storeId,
                          userId,
                        }),
                      ),
                  ),
                );
              },
            ),
          );

          errors = rounds.flat();
        });

        it('should refuse one of each two with a CartAlreadyOpenError', () => {
          expect(
            errors.filter((error: unknown): boolean => error === undefined),
          ).toHaveLength(RACE_ROUNDS);
          expect(errors.filter(CartAlreadyOpenError.is)).toHaveLength(
            RACE_ROUNDS,
          );
        });
      });
    });

    describe('having a completed cart for the user and store', () => {
      describe('when called', () => {
        let result: Cart;

        beforeAll(async () => {
          const cart: Cart = await completeCart(await createCart());

          result = await createCart(cart);
        });

        it('should create an empty open cart', () => {
          expect(result).toMatchObject({
            billingAddress: null,
            completedAt: null,
            countryCode: 'ES',
            currency: null,
            items: [],
            shippingAddress: null,
            shippingMethods: [],
            version: 0,
          });
        });
      });
    });

    describe('having a store without a reference', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const userId: string = randomUUID();

          await userEntityRefPersistencePrismaAdapter.add([userId]);
          thrown = await captureError(
            cartPersistencePrismaAdapter.create({
              countryCode: 'ES',
              createdAt: new Date(),
              currency: PriceFixtures.anyCurrency,
              deadline: buildLaterDate(),
              id: randomUUID(),
              storeId: randomUUID(),
              userId,
            }),
          );
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a user without a reference', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const storeId: string = randomUUID();

          await storeEntityRefPersistencePrismaAdapter.add([storeId]);
          thrown = await captureError(
            cartPersistencePrismaAdapter.create({
              countryCode: 'ES',
              createdAt: new Date(),
              currency: PriceFixtures.anyCurrency,
              deadline: buildLaterDate(),
              id: randomUUID(),
              storeId,
              userId: randomUUID(),
            }),
          );
        });

        it('should throw a UserNotFoundError', () => {
          expect(UserNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having a completed cart, a newer open one, and an open one in another store', () => {
      let completedCart: Cart;
      let openCart: Cart;
      let otherStoreCart: Cart;

      beforeAll(async () => {
        completedCart = await completeCart(await createCart());
        openCart = await createCart(completedCart);
        otherStoreCart = await createCart({ userId: completedCart.userId });
      });

      it.each<[string, () => CartFindFilters, () => Cart[]]>([
        [
          'a user, newest first',
          (): CartFindFilters => ({ userIds: [openCart.userId] }),
          (): Cart[] => [otherStoreCart, openCart, completedCart],
        ],
        [
          'a store',
          (): CartFindFilters => ({ storeIds: [openCart.storeId] }),
          (): Cart[] => [openCart, completedCart],
        ],
        [
          'open carts',
          (): CartFindFilters => ({
            isCompleted: false,
            storeIds: [openCart.storeId],
          }),
          (): Cart[] => [openCart],
        ],
        [
          'completed carts',
          (): CartFindFilters => ({
            isCompleted: true,
            userIds: [openCart.userId],
          }),
          (): Cart[] => [completedCart],
        ],
        [
          'an identifier and another user',
          (): CartFindFilters => ({
            ids: [openCart.id],
            userIds: [randomUUID()],
          }),
          (): Cart[] => [],
        ],
      ])(
        'should find the carts by %s',
        async (
          _: string,
          buildFilters: () => CartFindFilters,
          buildExpected: () => Cart[],
        ) => {
          await expect(findCarts(buildFilters())).resolves.toStrictEqual(
            buildExpected(),
          );
        },
      );

      it('should answer one page', async () => {
        await expect(
          cartPersistencePrismaAdapter.findMany({
            filters: { userIds: [openCart.userId] },
            pagination: { page: 2, pageSize: 1 },
          }),
        ).resolves.toStrictEqual([openCart]);
      });
    });
  });

  describe('.addItems', () => {
    describe('having two additions of one product variant', () => {
      describe('when both run at once', () => {
        let result: Cart;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          const productVariantId: string = randomUUID();

          await Promise.all(
            [randomUUID(), randomUUID()].map(
              async (id: string): Promise<void> =>
                cartPersistencePrismaAdapter.addItems(
                  cart,
                  [buildItemSnapshot({ id, productVariantId })],
                  buildLaterDate(),
                ),
            ),
          );

          result = await readCart(cart.id);
        });

        it('should keep one item with both quantities', () => {
          expect(
            result.items.map((item: CartItem): number => item.quantity),
          ).toStrictEqual([2]);
        });

        it('should count both changes', () => {
          expect(result.version).toBe(2);
        });
      });
    });

    describe('having the country of the cart', () => {
      describe('when called', () => {
        let result: Cart;

        beforeAll(async () => {
          const cart: Cart = await createCart();

          await cartPersistencePrismaAdapter.addItems(
            { expectedCountryCode: 'ES', id: cart.id, userId: cart.userId },
            [buildItemSnapshot()],
            buildLaterDate(),
          );
          result = await readCart(cart.id);
        });

        it('should store the item', () => {
          expect(result.items).toHaveLength(1);
        });
      });
    });

    describe('having another country than the one of the cart', () => {
      describe('when called', () => {
        let cart: Cart;
        let result: Cart;
        let thrown: unknown;

        beforeAll(async () => {
          cart = await createCart();
          thrown = await captureError(
            cartPersistencePrismaAdapter.addItems(
              { expectedCountryCode: 'PT', id: cart.id, userId: cart.userId },
              [buildItemSnapshot()],
              buildLaterDate(),
            ),
          );
          result = await readCart(cart.id);
        });

        it('should throw a CartCountryChangedError', () => {
          expect(CartCountryChangedError.is(thrown)).toBe(true);
        });

        it('should not change the cart', () => {
          expect(result).toStrictEqual(cart);
        });
      });
    });

    describe('having an addition that names a country racing a change of it', () => {
      describe('when both run at once, many times', () => {
        let outcomes: { isItemStored: boolean; isRefused: boolean }[];

        beforeAll(async () => {
          outcomes = await Promise.all(
            Array.from({ length: RACE_ROUNDS }, async () => {
              const { id, userId }: Cart = await createCart();
              const [additionError]: unknown[] = await Promise.all([
                captureError(
                  cartPersistencePrismaAdapter.addItems(
                    { expectedCountryCode: 'ES', id, userId },
                    [buildItemSnapshot()],
                    buildLaterDate(),
                  ),
                ),
                prismaClient.cart.update({
                  data: { country_code: 'PT' },
                  where: { id },
                }),
              ]);

              return {
                isItemStored: (await readCart(id)).items.length === 1,
                isRefused: CartCountryChangedError.is(additionError),
              };
            }),
          );
        });

        it('should either store the item before the change or refuse it', () => {
          expect(
            outcomes.filter(
              ({ isItemStored, isRefused }): boolean =>
                isItemStored === isRefused,
            ),
          ).toStrictEqual([]);
        });
      });
    });

    describe('having a cart whose country changes while the addition waits for it', () => {
      describe('when called', () => {
        let itemCount: number;
        let thrown: unknown;

        beforeAll(async () => {
          const { id, userId }: Cart = await createCart();
          let addition: Promise<unknown> = Promise.resolve();

          await prismaClient.$transaction(
            async (transaction: Prisma.TransactionClient): Promise<void> => {
              await transaction.cart.update({
                data: { country_code: 'PT' },
                where: { id },
              });
              addition = captureError(
                cartPersistencePrismaAdapter.addItems(
                  { expectedCountryCode: 'ES', id, userId },
                  [buildItemSnapshot()],
                  buildLaterDate(),
                ),
              );
              await sleep(LOCK_MILLISECONDS);
            },
          );
          thrown = await addition;
          itemCount = (await readCart(id)).items.length;
        });

        it('should throw a CartCountryChangedError', () => {
          expect(CartCountryChangedError.is(thrown)).toBe(true);
        });

        it('should not store the item', () => {
          expect(itemCount).toBe(0);
        });
      });
    });

    describe('having a cart locked until after the deadline', () => {
      describe('when called', () => {
        let changedCart: Cart;
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          let confirmLock: () => void = (): void => undefined;
          const locked: Promise<void> = new Promise<void>(
            (resolveLock: () => void): void => {
              confirmLock = resolveLock;
            },
          );
          const lock: Promise<void> = prismaClient.$transaction(
            async (transaction: Prisma.TransactionClient): Promise<void> => {
              await transaction.$queryRaw`SELECT "id" FROM "Cart" WHERE "id" = ${cart.id}::uuid FOR UPDATE`;
              confirmLock();
              await sleep(LOCK_MILLISECONDS);
            },
          );

          await locked;
          thrown = await captureError(
            cartPersistencePrismaAdapter.addItems(
              cart,
              [buildItemSnapshot()],
              new Date(Date.now() + SHORT_MILLISECONDS),
            ),
          );
          await lock;
          await sleep(SHORT_MILLISECONDS);
          changedCart = await readCart(cart.id);
        });

        it('should throw a CartPersistenceUnavailableError', () => {
          expect(CartPersistenceUnavailableError.is(thrown)).toBe(true);
        });

        it('should not store the item', () => {
          expect(changedCart.items).toStrictEqual([]);
        });
      });
    });

    describe('having an item with 998 units', () => {
      describe('when 2 more are added', () => {
        let result: Cart;
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          const productVariantId: string = randomUUID();

          await cartPersistencePrismaAdapter.addItems(
            cart,
            [buildItemSnapshot({ productVariantId, quantity: 998 })],
            buildLaterDate(),
          );
          thrown = await captureError(
            cartPersistencePrismaAdapter.addItems(
              cart,
              [buildItemSnapshot({ productVariantId, quantity: 2 })],
              buildLaterDate(),
            ),
          );
          result = await readCart(cart.id);
        });

        it('should throw a CartLimitReachedError', () => {
          expect(CartLimitReachedError.is(thrown)).toBe(true);
        });

        it('should keep the quantity', () => {
          expect(result.items[0]?.quantity).toBe(998);
        });
      });
    });

    describe('having 100 items', () => {
      describe('when another one is added', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();

          await cartPersistencePrismaAdapter.addItems(
            cart,
            Array.from({ length: 100 }, (): CartItemSnapshot =>
              buildItemSnapshot(),
            ),
            buildLaterDate(),
          );
          thrown = await captureError(
            cartPersistencePrismaAdapter.addItems(
              cart,
              [buildItemSnapshot()],
              buildLaterDate(),
            ),
          );
        });

        it('should throw a CartLimitReachedError', () => {
          expect(CartLimitReachedError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.updateItem', () => {
    describe('having an item', () => {
      describe('when called twice', () => {
        let result: Cart;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          const item: CartItemSnapshot = buildItemSnapshot();
          const change: {
            cartId: string;
            id: string;
            quantity: number;
            userId: string;
          } = {
            cartId: cart.id,
            id: item.id,
            quantity: 4,
            userId: cart.userId,
          };

          await cartPersistencePrismaAdapter.addItems(
            cart,
            [item],
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.updateItem(
            change,
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.updateItem(
            change,
            buildLaterDate(),
          );

          result = await readCart(cart.id);
        });

        it('should replace the quantity', () => {
          expect(result.items[0]?.quantity).toBe(4);
        });
      });
    });

    describe('having an item of another cart', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();

          thrown = await captureError(
            cartPersistencePrismaAdapter.updateItem(
              {
                cartId: cart.id,
                id: randomUUID(),
                quantity: 4,
                userId: cart.userId,
              },
              buildLaterDate(),
            ),
          );
        });

        it('should throw a CartItemNotFoundError', () => {
          expect(CartItemNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteItem', () => {
    describe('having an item', () => {
      describe('when called twice', () => {
        let result: Cart;
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          const item: CartItemSnapshot = buildItemSnapshot();
          const deletion: { cartId: string; id: string; userId: string } = {
            cartId: cart.id,
            id: item.id,
            userId: cart.userId,
          };

          await cartPersistencePrismaAdapter.addItems(
            cart,
            [item],
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.deleteItem(
            deletion,
            buildLaterDate(),
          );
          thrown = await captureError(
            cartPersistencePrismaAdapter.deleteItem(deletion, buildLaterDate()),
          );
          result = await readCart(cart.id);
        });

        it('should delete the item', () => {
          expect(result.items).toStrictEqual([]);
        });

        it('should throw a CartItemNotFoundError the second time', () => {
          expect(CartItemNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.addShippingMethod', () => {
    describe('having a shipping method for the same shipping profile', () => {
      describe('when called', () => {
        let expressMethod: CartShippingMethodSnapshot;
        let result: Cart;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          const shippingProfileId: string = randomUUID();

          expressMethod = buildShippingMethodSnapshot({
            name: 'Express',
            shippingProfileId,
          });

          await cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            buildShippingMethodSnapshot({ shippingProfileId }),
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            buildShippingMethodSnapshot({ name: 'Freight' }),
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            expressMethod,
            buildLaterDate(),
          );

          result = await readCart(cart.id);
        });

        it('should replace it and keep the one of another profile', () => {
          expect(
            result.shippingMethods.map(
              ({ name }: CartShippingMethod): string => name,
            ),
          ).toStrictEqual(['Express', 'Freight']);
          expect(result.shippingMethods[0]?.shippingOptionId).toBe(
            expressMethod.shippingOptionId,
          );
        });
      });
    });
  });

  describe('.deleteShippingMethod', () => {
    describe('having a shipping method', () => {
      describe('when called twice', () => {
        let result: Cart;
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();
          const shippingMethod: CartShippingMethodSnapshot =
            buildShippingMethodSnapshot();
          const deletion: { cartId: string; id: string; userId: string } = {
            cartId: cart.id,
            id: shippingMethod.id,
            userId: cart.userId,
          };

          await cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            shippingMethod,
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.deleteShippingMethod(
            deletion,
            buildLaterDate(),
          );
          thrown = await captureError(
            cartPersistencePrismaAdapter.deleteShippingMethod(
              deletion,
              buildLaterDate(),
            ),
          );
          result = await readCart(cart.id);
        });

        it('should delete the shipping method', () => {
          expect(result.shippingMethods).toStrictEqual([]);
        });

        it('should throw a CartShippingMethodNotFoundError the second time', () => {
          expect(CartShippingMethodNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a country and two addresses', () => {
      describe('when called, and then called to replace one and clear the other', () => {
        let changedCart: Cart;
        let result: Cart;

        beforeAll(async () => {
          const cart: Cart = await createCart();

          await cartPersistencePrismaAdapter.update(
            cart,
            {
              billingAddress: CartAddressFixtures.withRequiredFieldsOnly,
              countryCode: 'GI',
              shippingAddress: CartAddressFixtures.withCountryWithoutProvinces,
            },
            buildLaterDate(),
          );
          changedCart = await readCart(cart.id);

          await cartPersistencePrismaAdapter.update(
            changedCart,
            {
              ...UNCHANGED,
              billingAddress: CartAddressFixtures.any,
              shippingAddress: null,
            },
            buildLaterDate(),
          );
          result = await readCart(cart.id);
        });

        it('should store the country and both addresses', () => {
          expect(changedCart).toMatchObject({
            billingAddress: CartAddressFixtures.withRequiredFieldsOnly,
            countryCode: 'GI',
            shippingAddress: CartAddressFixtures.withCountryWithoutProvinces,
          });
        });

        it('should replace one, clear the other, and keep the country', () => {
          expect(result).toMatchObject({
            billingAddress: CartAddressFixtures.any,
            countryCode: 'GI',
            shippingAddress: null,
          });
        });
      });
    });

    describe('having a cart that changed since it was read', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const cart: Cart = await createCart();

          await cartPersistencePrismaAdapter.update(
            cart,
            {
              ...UNCHANGED,
              countryCode: 'PT',
            },
            buildLaterDate(),
          );
          thrown = await captureError(
            cartPersistencePrismaAdapter.update(
              cart,
              {
                ...UNCHANGED,
                shippingAddress: CartAddressFixtures.any,
              },
              buildLaterDate(),
            ),
          );
        });

        it('should throw a CartChangedError', () => {
          expect(CartChangedError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having another user', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          thrown = await captureError(
            cartPersistencePrismaAdapter.update(
              { ...(await createCart()), userId: randomUUID() },
              { ...UNCHANGED, countryCode: 'PT' },
              buildLaterDate(),
            ),
          );
        });

        it('should throw a CartNotFoundError', () => {
          expect(CartNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.complete', () => {
    describe('having a resolved cart', () => {
      describe('when called', () => {
        let result: Cart;
        let shippingProfileId: string;

        beforeAll(async () => {
          const cart: Cart = await createCart();

          shippingProfileId = randomUUID();

          await cartPersistencePrismaAdapter.addItems(
            cart,
            [buildItemSnapshot(), buildItemSnapshot()],
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            buildShippingMethodSnapshot({ shippingProfileId }),
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.complete(
            resolve(await readCart(cart.id), shippingProfileId),
            COMPLETED_AT_FIXTURE,
            buildLaterDate(),
          );

          result = await readCart(cart.id);
        });

        it('should keep the currency and the date', () => {
          expect(result).toMatchObject({
            completedAt: COMPLETED_AT_FIXTURE,
            currency: { code: 'eur', decimalDigits: 2 },
          });
        });

        it('should keep what each item was resolved with', () => {
          expect(result.items).toHaveLength(2);
          expect(result.items[1]).toMatchObject({
            productTitle: 'Current product',
            shippingProfileId,
            sku: null,
            thumbnail: 'https://example.com/current.png',
            unitPrice: { decimals: 3, value: 10500n },
            variantTitle: 'Current variant',
          });
        });

        it('should keep what the shipping method was resolved with', () => {
          expect(result.shippingMethods[0]).toMatchObject({
            amount: { decimals: 2, value: 495n },
            name: 'Current option',
          });
        });

        it('should keep where the delivery leaves from', () => {
          expect(result.shippingMethods[0]).toMatchObject({
            originAddress: StockLocationFixtures.any.address,
            stockLocationId: StockLocationFixtures.any.id,
          });
        });

        it('should keep the taxes, their date, and the total', () => {
          expect(result).toMatchObject({
            pricesIncludeTax: true,
            taxedOn: '2026-12-31',
            total: { decimals: 2, value: 1545n },
          });
          expect(new Set(result.taxLines)).toStrictEqual(
            new Set([
              ...result.items.map(({ id }: CartItem): TaxLine =>
                buildItemTaxLine(id),
              ),
              {
                ...TaxFixtures.anyShippingMethodLine,
                shippingMethodId: result.shippingMethods[0]?.id,
              },
              {
                ...TaxFixtures.anyItemLine,
                effect: TaxEffect.withhold,
                itemId: null,
                name: 'Order fee',
                rate: null,
              },
            ]),
          );
        });
      });
    });

    describe('having a completed cart that is read back', () => {
      describe('when resolved', () => {
        let completedCart: ResolvedCart;
        let result: ResolvedCart;
        let taxCalculationOutputPortMock: Mocked<TaxCalculationOutputPort>;

        beforeAll(async () => {
          const fulfillmentDirectoryOutputPortMock: Mocked<FulfillmentDirectoryOutputPort> =
            {
              findCoveringServiceZoneIds: vitest.fn(),
              findDeliveringShippingOptions: vitest.fn(),
              findShippingOptions: vitest.fn(),
              findStockLocations: vitest.fn(),
            };
          const cart: Cart = await createCart();

          taxCalculationOutputPortMock = { calculate: vitest.fn() };

          await cartPersistencePrismaAdapter.addItems(
            cart,
            [buildItemSnapshot()],
            buildLaterDate(),
          );
          await cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            buildShippingMethodSnapshot(),
            buildLaterDate(),
          );
          completedCart = resolve(await readCart(cart.id), randomUUID());
          await cartPersistencePrismaAdapter.complete(
            completedCart,
            COMPLETED_AT_FIXTURE,
            buildLaterDate(),
          );

          result = await new TaxedCartResolver(
            new CartResolver(
              {} as CatalogItemFinder,
              {} as CountryCurrencyFinder,
              fulfillmentDirectoryOutputPortMock,
              {} as PriceFinder,
            ),
            fulfillmentDirectoryOutputPortMock,
            taxCalculationOutputPortMock,
          ).resolveOne(await readCart(cart.id), buildLaterDate());
        });

        it('should not calculate its taxes again', () => {
          expect(taxCalculationOutputPortMock.calculate).not.toHaveBeenCalled();
        });

        it('should answer the taxes and the total the user saw', () => {
          expect(result).toMatchObject({
            issues: [],
            taxes: completedCart.taxes,
            total: completedCart.total,
          });
        });
      });
    });

    describe('having a completion racing an addition', () => {
      describe('when both run at once, many times', () => {
        let outcomes: RaceOutcome[];

        beforeAll(async () => {
          outcomes = await Promise.all(
            Array.from(
              { length: RACE_ROUNDS },
              async (): Promise<RaceOutcome> => {
                const cart: Cart = await createCart();

                await cartPersistencePrismaAdapter.addItems(
                  cart,
                  [buildItemSnapshot()],
                  buildLaterDate(),
                );
                await cartPersistencePrismaAdapter.addShippingMethod(
                  cart,
                  buildShippingMethodSnapshot(),
                  buildLaterDate(),
                );

                const resolvedCart: ResolvedCart = resolve(
                  await readCart(cart.id),
                  randomUUID(),
                );
                const [completionError, additionError]: [unknown, unknown] =
                  await Promise.all([
                    captureError(
                      cartPersistencePrismaAdapter.complete(
                        resolvedCart,
                        COMPLETED_AT_FIXTURE,
                        buildLaterDate(),
                      ),
                    ),
                    captureError(
                      cartPersistencePrismaAdapter.addItems(
                        cart,
                        [buildItemSnapshot()],
                        buildLaterDate(),
                      ),
                    ),
                  ]);

                const { completedAt, items }: Cart = await readCart(cart.id);

                return {
                  isAdditionRefused:
                    CartAlreadyCompletedError.is(additionError),
                  isCompleted: completedAt !== null,
                  isCompletionRefused: CartChangedError.is(completionError),
                  itemCount: items.length,
                };
              },
            ),
          );
        });

        it('should either complete the cart without the item or refuse the completion', () => {
          expect(
            outcomes.filter(
              (outcome: RaceOutcome): boolean =>
                !ALLOWED_RACE_OUTCOMES.some(
                  (allowedOutcome: RaceOutcome): boolean =>
                    isDeepStrictEqual(outcome, allowedOutcome),
                ),
            ),
          ).toStrictEqual([]);
        });
      });
    });
  });

  describe('having a completed cart', () => {
    let cart: Cart;

    beforeAll(async () => {
      cart = await completeCart(await createCart());
    });

    it.each<[string, () => Promise<void>]>([
      [
        '.addItems',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.addItems(
            cart,
            [buildItemSnapshot()],
            buildLaterDate(),
          ),
      ],
      [
        '.addShippingMethod',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.addShippingMethod(
            cart,
            buildShippingMethodSnapshot(),
            buildLaterDate(),
          ),
      ],
      [
        '.complete',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.complete(
            resolve(cart, randomUUID()),
            COMPLETED_AT_FIXTURE,
            buildLaterDate(),
          ),
      ],
      [
        '.deleteItem',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.deleteItem(
            {
              cartId: cart.id,
              id: (cart.items[0] as CartItem).id,
              userId: cart.userId,
            },
            buildLaterDate(),
          ),
      ],
      [
        '.deleteShippingMethod',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.deleteShippingMethod(
            {
              cartId: cart.id,
              id: (cart.shippingMethods[0] as CartShippingMethod).id,
              userId: cart.userId,
            },
            buildLaterDate(),
          ),
      ],
      [
        '.update',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.update(
            cart,
            {
              ...UNCHANGED,
              countryCode: 'PT',
            },
            buildLaterDate(),
          ),
      ],
      [
        '.updateItem',
        async (): Promise<void> =>
          cartPersistencePrismaAdapter.updateItem(
            {
              cartId: cart.id,
              id: (cart.items[0] as CartItem).id,
              quantity: 4,
              userId: cart.userId,
            },
            buildLaterDate(),
          ),
      ],
    ])(
      'should refuse %s with a CartAlreadyCompletedError and change nothing',
      async (_: string, change: () => Promise<void>) => {
        expect(CartAlreadyCompletedError.is(await captureError(change()))).toBe(
          true,
        );
        await expect(readCart(cart.id)).resolves.toStrictEqual(cart);
      },
    );
  });

  describe('having a user and a store with an open and a completed cart', () => {
    describe('when the user is removed', () => {
      let completedCart: Cart;
      let openCart: Cart;

      beforeAll(async () => {
        completedCart = await completeCart(await createCart());
        openCart = await createCart(completedCart);

        await cartPersistencePrismaAdapter.update(
          openCart,
          {
            ...UNCHANGED,
            shippingAddress: CartAddressFixtures.any,
          },
          buildLaterDate(),
        );
        await userEntityRefPersistencePrismaAdapter.remove([openCart.userId]);
      });

      it('should delete both carts', async () => {
        await expect(
          findCarts({ ids: [completedCart.id, openCart.id] }),
        ).resolves.toStrictEqual([]);
      });

      it('should delete their addresses', async () => {
        await expect(
          prismaClient.cartAddress.count({ where: { cart_id: openCart.id } }),
        ).resolves.toBe(0);
      });
    });

    describe('when the store is removed', () => {
      let otherStoreCart: Cart;
      let storeCart: Cart;

      beforeAll(async () => {
        storeCart = await createCart();
        otherStoreCart = await createCart({ userId: storeCart.userId });

        await storeEntityRefPersistencePrismaAdapter.remove([
          storeCart.storeId,
        ]);
      });

      it('should delete only the carts of the store', async () => {
        await expect(
          findCarts({ userIds: [storeCart.userId] }),
        ).resolves.toStrictEqual([otherStoreCart]);
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

vitest.mock(import('next/headers'), () => ({ cookies: vitest.fn() }));
vitest.mock(import('next/server'), () => ({ connection: vitest.fn() }));
vitest.mock(import('./isProductGone.ts'), () => ({
  isProductGone: vitest.fn(),
}));
vitest.mock(import('./cartHttpApi.ts'), () => ({
  addCartItem: vitest.fn(),
  changeCartCountry: vitest.fn(),
  createCart: vitest.fn(),
  findOpenCart: vitest.fn(),
}));

import { type cookies as readCookies, cookies } from 'next/headers';
import { type RedisClientType } from 'redis';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { getRedisClient } from '../../redis/server/getRedisClient.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { buildCartHref } from '../calculations/buildCartHref.ts';
import { buildChosenProductHref } from '../calculations/buildChosenProductHref.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { addCartItem, findOpenCart } from './cartHttpApi.ts';
import { isProductGone } from './isProductGone.ts';
import { settlePendingCartItems } from './settlePendingCartItems.ts';

type CookieStore = Awaited<ReturnType<typeof readCookies>>;

const CART_HREFS: readonly (string | undefined)[] = [
  buildCartHref([]),
  buildCartHref(['item-no-longer-waiting']),
];
/** More than the 250 ms that a call waits. */
const REDIS_PAUSE_MILLISECONDS: number = 400;
const SIGN_IN_ROUNDS: number = 50;

const cookieValueStorage: AsyncLocalStorage<string> = new AsyncLocalStorage();

function buildCookieValue(items: readonly PendingCartItem[]): string {
  return JSON.stringify(
    items.map((item: PendingCartItem): PendingCartItem => ({
      ...item,
      id: randomUUID(),
    })),
  );
}

async function settle(cookieValue: string): Promise<string | undefined> {
  return cookieValueStorage.run(cookieValue, async () =>
    settlePendingCartItems(SessionFixtures.any.accessToken, undefined),
  );
}

async function signInTwiceAtOnce(): Promise<(string | undefined)[]> {
  const cookieValue: string = buildCookieValue([
    CartFixtures.anyPendingItem,
    CartFixtures.anotherPendingItem,
  ]);

  return Promise.all([settle(cookieValue), settle(cookieValue)]);
}

describe(settlePendingCartItems, () => {
  beforeAll(async () => {
    (cookies as Mock<typeof cookies>).mockImplementation(
      async (): Promise<CookieStore> =>
        ({
          delete: vitest.fn(),
          get: () => ({ value: cookieValueStorage.getStore() }),
          set: vitest.fn(),
        }) as unknown as CookieStore,
    );
    (findOpenCart as Mock<typeof findOpenCart>).mockResolvedValue({
      isSuccess: true,
      value: CartFixtures.any,
    });
    (addCartItem as Mock<typeof addCartItem>).mockResolvedValue(
      HttpApiResultFixtures.withNoValue,
    );

    await (await getRedisClient()).ping();
  });

  afterAll(async () => {
    await (await getRedisClient()).close();
  });

  describe('having the same two items in two sign-ins', () => {
    describe('when both run at once, many times', () => {
      let paths: (string | undefined)[];

      beforeAll(async () => {
        paths = [];

        for (let round: number = 0; round < SIGN_IN_ROUNDS; round += 1) {
          paths.push(...(await signInTwiceAtOnce()));
        }
      });

      it('should add each item once each time', () => {
        expect(addCartItem).toHaveBeenCalledTimes(2 * SIGN_IN_ROUNDS);
      });

      it('should show the cart to both, and say when the other one has an item', () => {
        expect(
          paths.filter(
            (path: string | undefined): boolean => !CART_HREFS.includes(path),
          ),
        ).toStrictEqual([]);
      });
    });
  });

  describe('having an item in a sign-in that Redis answers too late', () => {
    describe('when called, and then called again with the same item', () => {
      let paths: (string | undefined)[];

      beforeAll(async () => {
        vitest.mocked(addCartItem).mockClear();
        vitest.mocked(isProductGone).mockResolvedValue(false);

        const redisClient: RedisClientType = await getRedisClient();
        const cookieValue: string = buildCookieValue([
          CartFixtures.anyPendingItem,
        ]);

        await redisClient.sendCommand([
          'CLIENT',
          'PAUSE',
          REDIS_PAUSE_MILLISECONDS.toString(),
          'ALL',
        ]);

        const firstPath: string | undefined = await settle(cookieValue);

        await redisClient.ping();
        paths = [firstPath, await settle(cookieValue)];
      });

      it('should add the item the second time only', () => {
        expect(paths).toStrictEqual([
          buildChosenProductHref(CartFixtures.anyPendingItem, [
            'service-unavailable',
          ]),
          '/cart',
        ]);
        expect(addCartItem).toHaveBeenCalledTimes(1);
      });
    });
  });
});

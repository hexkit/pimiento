import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  vitest,
} from 'vitest';

vitest.mock(import('next/headers'), () => ({ cookies: vitest.fn() }));

import { cookies } from 'next/headers';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import {
  MAXIMUM_ITEM_QUANTITY,
  MAXIMUM_PENDING_CART_ITEMS,
} from '../models/cartLimits.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import {
  deletePendingCartItemsCookie,
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from './pendingCartItemsCookie.ts';

type CookieStore = Awaited<ReturnType<typeof cookies>>;

const COOKIE_NAME: string = 'pimiento_pending_cart_items';
const MAXIMUM_COOKIE_BYTES: number = 4096;

function serializeWith(overrides: Record<string, unknown>): string {
  return JSON.stringify([
    CartFixtures.anotherPendingItem,
    { ...CartFixtures.anyPendingItem, ...overrides },
  ]);
}

describe('pendingCartItemsCookie', () => {
  let cookieStoreMock: Mocked<Pick<CookieStore, 'delete' | 'get' | 'set'>>;

  beforeAll(() => {
    cookieStoreMock = {
      delete: vitest.fn(),
      get: vitest.fn(),
      set: vitest.fn(),
    };

    (cookies as Mock<typeof cookies>).mockResolvedValue(
      cookieStoreMock as unknown as CookieStore,
    );
  });

  describe(deletePendingCartItemsCookie, () => {
    describe('when called', () => {
      beforeAll(async () => {
        await deletePendingCartItemsCookie();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete the cookie', () => {
        expect(cookieStoreMock.delete).toHaveBeenCalledExactlyOnceWith(
          COOKIE_NAME,
        );
      });
    });
  });

  describe(readPendingCartItemsCookie, () => {
    describe.each<[string, string | undefined, PendingCartItem[]]>([
      [
        'two items',
        serializeWith({}),
        [CartFixtures.anotherPendingItem, CartFixtures.anyPendingItem],
      ],
      ['no cookie', undefined, []],
      ['an empty text', '', []],
      ['a text that is not JSON', '{', []],
      ['a JSON text that is not a list', '{}', []],
      ...Object.keys(CartFixtures.anyPendingItem).map(
        (field: string): [string, string, PendingCartItem[]] => [
          `an item without ${field}`,
          serializeWith({ [field]: undefined }),
          [],
        ],
      ),
      ...Object.keys(CartFixtures.anyPendingItem).map(
        (field: string): [string, string, PendingCartItem[]] => [
          `an item with a ${field} that is not valid`,
          serializeWith({ [field]: '../users/me' }),
          [],
        ],
      ),
      ['an item with 1000 units', serializeWith({ quantity: 1000 }), []],
      [
        'eleven items',
        JSON.stringify(Array(11).fill(CartFixtures.anyPendingItem)),
        [],
      ],
    ])(
      'when called, and cookieStore.get() returns %s',
      (
        _: string,
        valueFixture: string | undefined,
        expectedResult: PendingCartItem[],
      ) => {
        let result: unknown;

        beforeAll(async () => {
          cookieStoreMock.get.mockReturnValueOnce(
            valueFixture === undefined
              ? undefined
              : { name: COOKIE_NAME, value: valueFixture },
          );

          result = await readPendingCartItemsCookie();
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the items, or else none', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      },
    );
  });

  describe(writePendingCartItemsCookie, () => {
    describe.each<[string, boolean]>([
      ['production', true],
      ['development', false],
    ])(
      'when called in %s',
      (nodeEnvironmentFixture: string, expectedSecure: boolean) => {
        beforeAll(async () => {
          vitest.stubEnv('NODE_ENV', nodeEnvironmentFixture);

          await writePendingCartItemsCookie([CartFixtures.anyPendingItem]);
        });

        afterAll(() => {
          vitest.unstubAllEnvs();
          vitest.clearAllMocks();
        });

        it('should set an HTTP-only cookie that lasts an hour', () => {
          expect(cookieStoreMock.set).toHaveBeenCalledExactlyOnceWith(
            COOKIE_NAME,
            JSON.stringify([CartFixtures.anyPendingItem]),
            {
              httpOnly: true,
              maxAge: 3600,
              path: '/',
              sameSite: 'lax',
              secure: expectedSecure,
            },
          );
        });
      },
    );

    describe('having as many items as can wait', () => {
      describe('when called', () => {
        let cookieText: string;

        beforeAll(async () => {
          await writePendingCartItemsCookie(
            Array<PendingCartItem>(MAXIMUM_PENDING_CART_ITEMS).fill({
              ...CartFixtures.anyPendingItem,
              quantity: MAXIMUM_ITEM_QUANTITY,
            }),
          );

          cookieText = `${COOKIE_NAME}=${encodeURIComponent(
            (cookieStoreMock.set as Mock).mock.calls[0]?.[1] as string,
          )}`;
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should write no more than a browser stores', () => {
          expect(cookieText.length).toBeLessThan(MAXIMUM_COOKIE_BYTES);
        });
      });
    });

    describe('having no items', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await writePendingCartItemsCookie([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the cookie', () => {
          expect(cookieStoreMock.set).not.toHaveBeenCalled();
          expect(cookieStoreMock.delete).toHaveBeenCalledExactlyOnceWith(
            COOKIE_NAME,
          );
        });
      });
    });
  });
});

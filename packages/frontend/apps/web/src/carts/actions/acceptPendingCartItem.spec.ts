import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/callWithSessionToken.ts'), () => ({
  callWithSessionToken: vitest.fn(),
}));
vitest.mock(
  import('../../sessions/server/deleteEndedSessionCookie.ts'),
  () => ({ deleteEndedSessionCookie: vitest.fn() }),
);
vitest.mock(import('../server/addPendingCartItems.ts'), () => ({
  addPendingCartItems: vitest.fn(),
}));
vitest.mock(import('../server/pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { callWithSessionToken } from '../../sessions/server/callWithSessionToken.ts';
import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';
import { buildChosenProductHref } from '../calculations/buildChosenProductHref.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { addPendingCartItems } from '../server/addPendingCartItems.ts';
import { readPendingCartItemsCookie } from '../server/pendingCartItemsCookie.ts';
import { acceptPendingCartItem } from './acceptPendingCartItem.ts';

async function accept(cookieItems: PendingCartItem[]): Promise<string> {
  const formData: FormData = new FormData();
  formData.set('id', CartFixtures.anyPendingItem.id);
  formData.set('agreement', 'country-and-address');

  (readPendingCartItemsCookie as Mock).mockResolvedValueOnce(cookieItems);

  return acceptPendingCartItem(formData);
}

describe(acceptPendingCartItem, () => {
  beforeAll(() => {
    (callWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe.each<[string, PendingCartItem[]]>([
    ['no item waits', []],
    ['another item waits', [CartFixtures.anotherPendingItem]],
  ])(
    'when called, and %s',
    (_: string, cookieItemsFixture: PendingCartItem[]) => {
      let result: unknown;

      beforeAll(async () => {
        result = await accept(cookieItemsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should add nothing', () => {
        expect(addPendingCartItems).not.toHaveBeenCalled();
      });

      it('should ask the shopper to look at the cart', () => {
        expect(result).toBe('/cart?addition=item-no-longer-waiting');
      });
    },
  );

  describe('when called, and nobody is signed in any more', () => {
    let result: unknown;

    beforeAll(async () => {
      (callWithSessionToken as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );

      result = await accept([CartFixtures.anyPendingItem]);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should delete the cookie of the ended session', () => {
      expect(deleteEndedSessionCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should ask the shopper to sign in', () => {
      expect(result).toBe('/login');
    });
  });

  describe.each<[string, HttpApiResult<string>, string]>([
    ['the page to show', { isSuccess: true, value: '/cart' }, '/cart'],
    [
      'a failure',
      { code: 'service-unavailable', isSuccess: false },
      buildChosenProductHref(CartFixtures.anyPendingItem, [
        'service-unavailable',
      ]),
    ],
  ])(
    'when called, and the item waits behind another, and addPendingCartItems() resolves %s',
    (_: string, resultFixture: HttpApiResult<string>, expectedHref: string) => {
      let result: unknown;

      beforeAll(async () => {
        (addPendingCartItems as Mock).mockResolvedValueOnce(resultFixture);

        result = await accept([
          CartFixtures.anotherPendingItem,
          CartFixtures.anyPendingItem,
        ]);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should add it first, with the agreement of the shopper', () => {
        expect(addPendingCartItems).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          [CartFixtures.anyPendingItem, CartFixtures.anotherPendingItem],
          'country-and-address',
        );
      });

      it('should show what became of it', () => {
        expect(result).toBe(expectedHref);
      });
    },
  );
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/cache'), () => ({ revalidatePath: vitest.fn() }));
vitest.mock(import('../../sessions/server/callWithSessionToken.ts'), () => ({
  callWithSessionToken: vitest.fn(),
}));
vitest.mock(
  import('../../sessions/server/deleteEndedSessionCookie.ts'),
  () => ({ deleteEndedSessionCookie: vitest.fn() }),
);
vitest.mock(import('../server/addItemToCart.ts'), () => ({
  addItemToCart: vitest.fn(),
}));
vitest.mock(import('../server/forgetPendingCartItemsOfVariant.ts'), () => ({
  forgetPendingCartItemsOfVariant: vitest.fn(),
}));
vitest.mock(import('../server/pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
  writePendingCartItemsCookie: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { callWithSessionToken } from '../../sessions/server/callWithSessionToken.ts';
import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { addItemToCart } from '../server/addItemToCart.ts';
import { forgetPendingCartItemsOfVariant } from '../server/forgetPendingCartItemsOfVariant.ts';
import {
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from '../server/pendingCartItemsCookie.ts';
import { addToCart } from './addToCart.ts';

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of Object.entries(CartFixtures.anyChoice)) {
    formData.set(name, String(value));
  }

  formData.set('agreement', 'country');

  return formData;
}

describe(addToCart, () => {
  beforeAll(() => {
    (callWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe('having a form without a choice', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await addToCart(new FormData());
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call nothing', () => {
        expect(callWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        expect(result).toStrictEqual({
          failureCode: 'invalid-request',
          status: 'failed',
        });
      });
    });
  });

  describe('when called, and addItemToCart() resolves an outcome', () => {
    let claimResult: unknown;
    let result: unknown;

    beforeAll(async () => {
      (addItemToCart as Mock<typeof addItemToCart>).mockResolvedValueOnce({
        isSuccess: true,
        value: { status: 'added' },
      });

      result = await addToCart(buildFormData());
      claimResult = await (
        addItemToCart as Mock<typeof addItemToCart>
      ).mock.calls[0]?.[1].claim();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should add the choice with the agreement of the shopper', () => {
      expect(addItemToCart).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        {
          agreement: 'country',
          choice: CartFixtures.anyChoice,
          claim: expect.any(Function),
        },
      );
    });

    it('should need no claim', () => {
      expect(claimResult).toStrictEqual({ isSuccess: true, value: true });
    });

    it('should render the cart page again the next time', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith('/cart');
    });

    it('should forget the items of the variant that wait', () => {
      expect(forgetPendingCartItemsOfVariant).toHaveBeenCalledExactlyOnceWith(
        CartFixtures.anyChoice.productVariantId,
      );
    });

    it('should return the outcome', () => {
      expect(result).toStrictEqual({ status: 'added' });
    });
  });

  describe('when called, and addItemToCart() resolves a question', () => {
    beforeAll(async () => {
      (addItemToCart as Mock<typeof addItemToCart>).mockResolvedValueOnce({
        isSuccess: true,
        value: {
          question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
          status: 'question',
        },
      });

      await addToCart(buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should forget no item that waits', () => {
      expect(forgetPendingCartItemsOfVariant).not.toHaveBeenCalled();
    });
  });

  describe('when called, and addItemToCart() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (addItemToCart as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeStoreNotFound,
      );

      result = await addToCart(buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should keep no item', () => {
      expect(writePendingCartItemsCookie).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual({
        failureCode: 'store-not-found',
        status: 'failed',
      });
    });
  });

  describe('when called, and nobody is signed in, and another item waits', () => {
    let result: unknown;

    beforeAll(async () => {
      (callWithSessionToken as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([
        CartFixtures.anotherPendingItem,
      ]);

      result = await addToCart(buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should add nothing, and keep both items', () => {
      expect(addItemToCart).not.toHaveBeenCalled();
      expect(writePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith([
        CartFixtures.anotherPendingItem,
        { ...CartFixtures.anyChoice, id: expect.any(String) },
      ]);
    });

    it('should delete the cookie of an ended session', () => {
      expect(deleteEndedSessionCookie).toHaveBeenCalledExactlyOnceWith();
    });

    it('should return that the shopper has to sign in', () => {
      expect(result).toStrictEqual({ status: 'signed-out' });
    });
  });

  describe('when called, and nobody is signed in, and no more items can wait', () => {
    let result: unknown;

    beforeAll(async () => {
      (callWithSessionToken as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeAuthenticationRequired,
      );
      (readPendingCartItemsCookie as Mock).mockResolvedValueOnce(
        Array(10).fill(CartFixtures.anotherPendingItem),
      );

      result = await addToCart(buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not change the items that wait', () => {
      expect(writePendingCartItemsCookie).not.toHaveBeenCalled();
    });

    it('should return a "too-many-waiting-items" failure', () => {
      expect(result).toStrictEqual({
        failureCode: 'too-many-waiting-items',
        status: 'failed',
      });
    });
  });
});

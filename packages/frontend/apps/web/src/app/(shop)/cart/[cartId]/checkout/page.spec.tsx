import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  notFound: vitest.fn<() => never>(() => {
    throw new Error('not found');
  }),
  redirect: vitest.fn<() => never>(() => {
    throw new Error('redirect');
  }),
}));
vitest.mock(
  import('../../../../../checkout/components/CheckoutOverview.tsx'),
  () => ({ CheckoutOverview: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(import('../../../../../checkout/server/getCheckout.ts'), () => ({
  getCheckout: vitest.fn(),
}));
vitest.mock(
  import('../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({ runWithSessionToken: vitest.fn() }),
);

import { cleanup, render, screen } from '@testing-library/react';
import { notFound, redirect } from 'next/navigation';

import { CartFixtures } from '../../../../../carts/fixtures/CartFixtures.ts';
import { CheckoutOverview } from '../../../../../checkout/components/CheckoutOverview.tsx';
import { CheckoutFixtures } from '../../../../../checkout/fixtures/CheckoutFixtures.ts';
import { type Checkout } from '../../../../../checkout/models/Checkout.ts';
import { getCheckout } from '../../../../../checkout/server/getCheckout.ts';
import { HttpApiResultFixtures } from '../../../../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../../../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../stores/fixtures/StoreFixtures.ts';
import CheckoutPage from './page.tsx';

const CART_ID_FIXTURE: string = CartFixtures.any.id;
const CHECKOUT_FIXTURE: Checkout = {
  cart: CheckoutFixtures.cartWithDelivery,
  openSection: 'review',
  storeName: StoreFixtures.any.name,
};
const CHECKOUT_HREF_FIXTURE: string = `/cart/${CART_ID_FIXTURE}/checkout`;

async function callPage(
  result: HttpApiResult<Checkout>,
  searchParams: Record<string, string> = {},
): Promise<React.JSX.Element> {
  (getCheckout as Mock<typeof getCheckout>).mockResolvedValueOnce(result);

  return CheckoutPage({
    params: Promise.resolve({ cartId: CART_ID_FIXTURE }),
    searchParams: Promise.resolve(searchParams),
  });
}

describe(CheckoutPage, () => {
  beforeAll(() => {
    (runWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe.each<[string, Record<string, string>, string | undefined, string]>([
    ['no step', {}, undefined, CHECKOUT_HREF_FIXTURE],
    [
      'a step',
      { step: 'address' },
      'address',
      `${CHECKOUT_HREF_FIXTURE}?step=address`,
    ],
    ['an unknown step', { step: 'unknown' }, undefined, CHECKOUT_HREF_FIXTURE],
  ])(
    'having %s',
    (
      _: string,
      searchParamsFixture: Record<string, string>,
      expectedStep: string | undefined,
      expectedReturnPath: string,
    ) => {
      describe('when called, and getCheckout() resolves a checkout', () => {
        beforeAll(async () => {
          render(
            await callPage(
              { isSuccess: true, value: CHECKOUT_FIXTURE },
              searchParamsFixture,
            ),
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should ask for the cart and the step, and return to them after a sign-in', () => {
          expect(getCheckout).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            CART_ID_FIXTURE,
            expectedStep,
          );
          expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
            expectedReturnPath,
          );
        });

        it('should render the checkout with the name of the store', () => {
          expect(
            screen.getByText(`Your cart in ${StoreFixtures.any.name}`),
          ).toBeDefined();
          expect((CheckoutOverview as Mock).mock.calls[0]?.[0]).toStrictEqual({
            checkout: CHECKOUT_FIXTURE,
          });
        });
      });
    },
  );

  describe('when called, and getCheckout() resolves an empty cart', () => {
    let result: unknown;

    beforeAll(async () => {
      try {
        await callPage({
          isSuccess: true,
          value: {
            canChangeCountry: true,
            cart: CartFixtures.withNoItems,
            openSection: 'address',
            storeName: StoreFixtures.any.name,
            suggestedAddress: undefined,
          },
        });
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should go back to the cart page', () => {
      expect(result).toStrictEqual(new Error('redirect'));
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/cart');
    });
  });

  describe('when called, and getCheckout() resolves that there is no such cart', () => {
    let result: unknown;

    beforeAll(async () => {
      try {
        await callPage({ code: 'cart-not-found', isSuccess: false });
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should show the not-found page', () => {
      expect(result).toStrictEqual(new Error('not found'));
      expect(notFound).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe('when called, and getCheckout() resolves another failure', () => {
    beforeAll(async () => {
      render(
        await callPage(HttpApiResultFixtures.anyFailure, { step: 'delivery' }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should ask to try the same step again', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We cannot show your cart. Something went wrong on our side. Please try again in a moment.',
      );
      expect(
        screen.getByRole('link', { name: 'Try again' }).getAttribute('href'),
      ).toBe(`${CHECKOUT_HREF_FIXTURE}?step=delivery`);
      expect(CheckoutOverview).not.toHaveBeenCalled();
    });
  });
});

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
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/cartHttpApi.ts'), () => ({
  deleteCartItem: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { deleteCartItem as deleteCartItemInHttpApi } from '../server/cartHttpApi.ts';
import { deleteCartItem } from './deleteCartItem.ts';

describe(deleteCartItem, () => {
  beforeAll(() => {
    (runWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe.each<
    [string, HttpApiResult<undefined>, HttpApiFailureCode | undefined]
  >([
    ['a success', HttpApiResultFixtures.withNoValue, undefined],
    [
      'a failure',
      { code: 'cart-item-not-found', isSuccess: false },
      'cart-item-not-found',
    ],
  ])(
    'when called, and deleteCartItem() resolves %s',
    (
      _: string,
      resultFixture: HttpApiResult<undefined>,
      expectedFailureCode: HttpApiFailureCode | undefined,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        const formData: FormData = new FormData();
        formData.set('cartId', CartFixtures.any.id);
        formData.set('cartItemId', CartFixtures.anyItem.id);

        (deleteCartItemInHttpApi as Mock).mockResolvedValueOnce(resultFixture);

        result = await deleteCartItem({ failureCode: undefined }, formData);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete the item', () => {
        expect(deleteCartItemInHttpApi).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          CartFixtures.any.id,
          CartFixtures.anyItem.id,
        );
      });

      it('should return to the cart page after a sign-in', () => {
        expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
          '/cart',
        );
      });

      it('should render the cart page again', () => {
        expect(revalidatePath).toHaveBeenCalledExactlyOnceWith('/cart');
      });

      it('should return the failure, if any', () => {
        expect(result).toStrictEqual({ failureCode: expectedFailureCode });
      });
    },
  );
});

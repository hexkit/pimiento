import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { canItemBeInCart } from './canItemBeInCart.ts';

describe(canItemBeInCart, () => {
  describe.each<[string, CartAdditionOutcome, boolean]>([
    ['an item that was added', { status: 'added' }, true],
    [
      'an addition in doubt',
      { failureCode: 'addition-in-doubt', status: 'failed' },
      true,
    ],
    [
      'an item that was refused',
      { failureCode: 'cart-limit-reached', status: 'failed' },
      false,
    ],
    [
      'a question',
      {
        question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
        status: 'question',
      },
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      outcomeFixture: CartAdditionOutcome,
      expectedResult: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = canItemBeInCart(outcomeFixture);
        });

        it('should return whether the cart may have it', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});

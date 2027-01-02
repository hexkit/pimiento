import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { describeLostCartItem } from './describeLostCartItem.ts';

describe(describeLostCartItem, () => {
  describe.each<[CartAdditionFailureCode, string]>([
    [
      'addition-in-doubt',
      'We could not tell whether an item you chose was added. Check whether it is in your cart.',
    ],
    [
      'item-no-longer-waiting',
      'An item you chose no longer waits to be added. Check whether it is in your cart.',
    ],
    [
      'product-variant-not-found',
      'An item you chose was not added to your cart. The store no longer sells it.',
    ],
  ])(
    'having %s',
    (codeFixture: CartAdditionFailureCode, expectedResult: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeLostCartItem(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});

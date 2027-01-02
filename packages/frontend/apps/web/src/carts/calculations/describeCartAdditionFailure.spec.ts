import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { describeCartAdditionFailure } from './describeCartAdditionFailure.ts';

describe(describeCartAdditionFailure, () => {
  describe.each<[CartAdditionFailureCode, string]>([
    [
      'addition-in-doubt',
      'We could not tell whether “shirt M” was added. Look at your cart before you try again.',
    ],
    [
      'item-no-longer-waiting',
      'An item you chose no longer waits to be added. Check whether it is in your cart.',
    ],
    [
      'product-variant-not-found',
      '“shirt M” was not added to your cart. The store no longer sells it.',
    ],
    [
      'too-many-waiting-items',
      '“shirt M” was not added to your cart. Sign in first: 10 items already wait until you do.',
    ],
    [
      'cart-limit-reached',
      '“shirt M” was not added to your cart. A cart holds at most 100 products, and 999 units of each.',
    ],
  ])(
    'having %s',
    (codeFixture: CartAdditionFailureCode, expectedResult: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCartAdditionFailure(codeFixture, '“shirt M”');
        });

        it('should return the message', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );

  describe('having an item without a name', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeCartAdditionFailure(
          'product-variant-not-found',
          'the variant you chose',
        );
      });

      it('should start the sentence with a capital', () => {
        expect(result).toBe(
          'The variant you chose was not added to your cart. The store no longer sells it.',
        );
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type CheckoutFailureCode } from '../models/CheckoutFailureCode.ts';
import { describeCheckoutFailure } from './describeCheckoutFailure.ts';

describe(describeCheckoutFailure, () => {
  describe.each<[CheckoutFailureCode, string]>([
    ['billing-country-missing', 'Choose the country of the billing address.'],
    [
      'billing-postal-code-missing',
      'Enter the postal code of the billing address, or say that it has none.',
    ],
    ['billing-region-missing', 'Choose the region of the billing address.'],
    ['shipping-country-missing', 'Choose the country of the shipping address.'],
    ['shipping-option-missing', 'Choose a delivery for each group of items.'],
    [
      'shipping-postal-code-missing',
      'Enter the postal code of the shipping address, or say that it has none.',
    ],
    ['shipping-region-missing', 'Choose the region of the shipping address.'],
    [
      'shipping-option-not-available',
      'That shipping option is not available for your cart.',
    ],
  ])('having %s', (codeFixture: CheckoutFailureCode, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeCheckoutFailure(codeFixture);
      });

      it('should return the message', () => {
        expect(result).toBe(expected);
      });
    });
  });
});

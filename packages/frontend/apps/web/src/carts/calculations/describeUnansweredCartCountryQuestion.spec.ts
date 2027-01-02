import { beforeAll, describe, expect, it } from 'vitest';

import { describeUnansweredCartCountryQuestion } from './describeUnansweredCartCountryQuestion.ts';

describe(describeUnansweredCartCountryQuestion, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = describeUnansweredCartCountryQuestion(
        { cartCountryCode: 'PT', isShippingAddressRemoved: true },
        'ES',
        '“shirt M”',
      );
    });

    it('should say that the item was not added, why, and what to do', () => {
      expect(result).toBe(
        '“shirt M” was not added to your cart. Your cart in this store is for Portugal, and you chose at the prices of Spain. Add it again if you want to change the country of the cart.',
      );
    });
  });
});

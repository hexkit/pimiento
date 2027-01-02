import { beforeAll, describe, expect, it } from 'vitest';

import { describeCartCountryDifference } from './describeCartCountryDifference.ts';

describe(describeCartCountryDifference, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = describeCartCountryDifference('PT', 'ES');
    });

    it('should name both countries', () => {
      expect(result).toBe(
        'Your cart in this store is for Portugal, and you chose at the prices of Spain.',
      );
    });
  });
});

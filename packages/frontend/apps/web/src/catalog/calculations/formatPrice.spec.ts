import { beforeAll, describe, expect, it } from 'vitest';

import { formatPrice } from './formatPrice.ts';

describe(formatPrice, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = formatPrice(349);
    });

    it('should return a euro amount', () => {
      expect(result).toBe('€3.49');
    });
  });
});

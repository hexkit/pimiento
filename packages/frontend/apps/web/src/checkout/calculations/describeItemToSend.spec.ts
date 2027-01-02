import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { describeItemToSend } from './describeItemToSend.ts';

describe(describeItemToSend, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = describeItemToSend(CartFixtures.anyItem);
    });

    it('should return the quantity and the variant', () => {
      expect(result).toBe('2 × Linen shirt, Linen shirt M Red');
    });
  });
});

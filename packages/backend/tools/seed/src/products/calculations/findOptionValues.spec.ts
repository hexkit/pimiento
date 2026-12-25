import { beforeAll, describe, expect, it } from 'vitest';

import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { findOptionValues } from './findOptionValues.js';

describe(findOptionValues, () => {
  describe('having values of the option', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findOptionValues(ProductOptionFixtures.withTitleColor, [
          'Navy Blue',
        ]);
      });

      it('should return those option values', () => {
        expect(result).toStrictEqual([
          { id: 'navy-id', rank: 1, value: 'Navy Blue' },
        ]);
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { buildCombinations } from './buildCombinations.js';

describe(buildCombinations, () => {
  describe('having no value lists', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCombinations([]);
      });

      it('should return one empty combination', () => {
        expect(result).toStrictEqual([[]]);
      });
    });
  });

  describe('having two value lists', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCombinations([
          ['S', 'M'],
          ['Red', 'Blue'],
        ]);
      });

      it('should return every combination, the last list varying first', () => {
        expect(result).toStrictEqual([
          ['S', 'Red'],
          ['S', 'Blue'],
          ['M', 'Red'],
          ['M', 'Blue'],
        ]);
      });
    });
  });
});

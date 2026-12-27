import { beforeAll, describe, expect, it } from 'vitest';

import { normalizeCity } from './normalizeCity.js';

describe(normalizeCity, () => {
  describe.each<[string, string, string]>([
    ['a city with another case and spaces', ' MADRID ', 'madrid'],
    ['a city with an accented character', 'M\u00e1laga', 'm\u00e1laga'],
    [
      'a city whose accent is a character of its own',
      'Ma\u0301laga',
      'm\u00e1laga',
    ],
  ])('having %s', (_: string, cityFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = normalizeCity(cityFixture);
      });

      it('should return the text to compare', () => {
        expect(result).toBe(expected);
      });
    });
  });
});

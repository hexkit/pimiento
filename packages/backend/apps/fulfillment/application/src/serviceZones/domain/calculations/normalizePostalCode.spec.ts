import { beforeAll, describe, expect, it } from 'vitest';

import { normalizePostalCode } from './normalizePostalCode.js';

describe(normalizePostalCode, () => {
  describe.each<[string, string, string]>([
    ['only digits', '28013', '28013'],
    ['an inner space', 'EH6 5DT', 'EH65DT'],
    ['a hyphen', '00-950', '00950'],
    ['lower case', '1012ab', '1012AB'],
    ['spaces around it', ' 28013 ', '28013'],
  ])(
    'having a postal code with %s',
    (_: string, postalCodeFixture: string, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = normalizePostalCode(postalCodeFixture);
        });

        it('should return its letters and digits in upper case', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

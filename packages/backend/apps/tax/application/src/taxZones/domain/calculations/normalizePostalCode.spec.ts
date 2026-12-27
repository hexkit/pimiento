import { beforeAll, describe, expect, it } from 'vitest';

import { normalizePostalCode } from './normalizePostalCode.js';

describe(normalizePostalCode, () => {
  describe.each<[string, string, string]>([
    ['digits', '28013', '28013'],
    ['lowercase letters', 'sw1a1aa', 'SW1A1AA'],
    ['spaces', ' SW1A 1AA ', 'SW1A1AA'],
    ['a hyphen', '100-0001', '1000001'],
    ['only separators', ' - ', ''],
  ])(
    'having a postal code with %s',
    (_: string, postalCodeFixture: string, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = normalizePostalCode(postalCodeFixture);
        });

        it('should return it in uppercase without separators', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

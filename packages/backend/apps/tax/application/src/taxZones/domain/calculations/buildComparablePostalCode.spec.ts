import { beforeAll, describe, expect, it } from 'vitest';

import { buildComparablePostalCode } from './buildComparablePostalCode.js';

describe(buildComparablePostalCode, () => {
  describe.each<[string, string, string, number, string]>([
    ['a ZIP code', '90210', 'US', 5, '90210'],
    ['a ZIP code with four more digits', '90210-1234', 'US', 5, '90210'],
    [
      'a ZIP code with four more digits and a compared one that has them',
      '90210-1234',
      'US',
      9,
      '902101234',
    ],
    ['nine digits of another country', '90210-1234', 'ES', 5, '902101234'],
    ['a longer text that is not a ZIP code', 'sw1a 1aa', 'US', 5, 'SW1A1AA'],
  ])(
    'having %s',
    (
      _: string,
      postalCodeFixture: string,
      countryCodeFixture: string,
      comparedLengthFixture: number,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildComparablePostalCode(
            postalCodeFixture,
            countryCodeFixture,
            comparedLengthFixture,
          );
        });

        it('should return the postal code to compare', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../../../truths/domain/models/Truth.js';
import { TaxAddressField } from '../models/TaxAddressField.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { evaluatePostalCode } from './evaluatePostalCode.js';

const COVERED: Truth<TaxAddressField> = { holds: true, isDecided: true };
const NOT_COVERED: Truth<TaxAddressField> = { holds: false, isDecided: true };
const UNDECIDED: Truth<TaxAddressField> = {
  isDecided: false,
  missing: [TaxAddressField.postalCode],
};

const EXACT_FIXTURE: TaxZonePostalCode = {
  type: TaxZonePostalCodeType.exact,
  value: '90210-1234',
};
const PREFIX_FIXTURE: TaxZonePostalCode = {
  type: TaxZonePostalCodeType.prefix,
  value: '90210-1',
};
const RANGE_FIXTURE: TaxZonePostalCode = {
  from: '90210-1000',
  to: '90212-1999',
  type: TaxZonePostalCodeType.range,
};

describe(evaluatePostalCode, () => {
  describe.each<
    [string, TaxZonePostalCode, string, string, Truth<TaxAddressField>]
  >([
    ['the exact ZIP code', EXACT_FIXTURE, '902101234', 'US', COVERED],
    ['the start of the ZIP code', EXACT_FIXTURE, '90210', 'US', UNDECIDED],
    [
      'the start of another ZIP code',
      EXACT_FIXTURE,
      '90211',
      'US',
      NOT_COVERED,
    ],
    [
      'the same digits in a country without ZIP codes',
      EXACT_FIXTURE,
      '90210',
      'ES',
      NOT_COVERED,
    ],
    ['a ZIP code with the prefix', PREFIX_FIXTURE, '90210-1234', 'US', COVERED],
    ['the start of the prefix', PREFIX_FIXTURE, '90210', 'US', UNDECIDED],
    ['the start of another prefix', PREFIX_FIXTURE, '90211', 'US', NOT_COVERED],
    ['a ZIP code of the range', RANGE_FIXTURE, '90210-1500', 'US', COVERED],
    ['the start of the range', RANGE_FIXTURE, '90210', 'US', UNDECIDED],
    ['a ZIP code wholly in the range', RANGE_FIXTURE, '90211', 'US', COVERED],
    ['the end of the range', RANGE_FIXTURE, '90212', 'US', UNDECIDED],
    ['a ZIP code after the range', RANGE_FIXTURE, '90213', 'US', NOT_COVERED],
    [
      'a ZIP code of an area that names five digits',
      { type: TaxZonePostalCodeType.exact, value: '90210' },
      '90210',
      'US',
      COVERED,
    ],
  ])(
    'having %s',
    (
      _: string,
      areaPostalCodeFixture: TaxZonePostalCode,
      postalCodeFixture: string,
      countryCodeFixture: string,
      expected: Truth<TaxAddressField>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = evaluatePostalCode(
            areaPostalCodeFixture,
            postalCodeFixture,
            countryCodeFixture,
          );
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

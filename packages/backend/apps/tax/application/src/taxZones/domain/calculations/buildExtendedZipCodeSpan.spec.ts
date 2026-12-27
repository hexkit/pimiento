import { beforeAll, describe, expect, it } from 'vitest';

import { type PostalCodeSpan } from '../models/PostalCodeSpan.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { buildExtendedZipCodeSpan } from './buildExtendedZipCodeSpan.js';

describe(buildExtendedZipCodeSpan, () => {
  describe.each<[string, TaxZonePostalCode, PostalCodeSpan | null]>([
    [
      'an exact ZIP code of nine digits',
      { type: TaxZonePostalCodeType.exact, value: '90210-1234' },
      { from: '902101234', to: '902101234' },
    ],
    [
      'an exact ZIP code of five digits',
      { type: TaxZonePostalCodeType.exact, value: '90210' },
      null,
    ],
    [
      'a prefix longer than five digits',
      { type: TaxZonePostalCodeType.prefix, value: '90210-1' },
      { from: '902101000', to: '902101999' },
    ],
    [
      'a prefix of five digits',
      { type: TaxZonePostalCodeType.prefix, value: '90210' },
      null,
    ],
    [
      'a range of nine digits',
      {
        from: '90210-1000',
        to: '90210-1999',
        type: TaxZonePostalCodeType.range,
      },
      { from: '902101000', to: '902101999' },
    ],
    [
      'a range of five digits',
      { from: '90210', to: '90215', type: TaxZonePostalCodeType.range },
      null,
    ],
  ])(
    'having %s',
    (
      _: string,
      postalCodeFixture: TaxZonePostalCode,
      expected: PostalCodeSpan | null,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildExtendedZipCodeSpan(postalCodeFixture);
        });

        it('should return the expected span', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

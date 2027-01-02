import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../../../truths/domain/models/Truth.js';
import { TaxAddressFixtures } from '../fixtures/TaxAddressFixtures.js';
import { TaxZoneAreaFixtures } from '../fixtures/TaxZoneAreaFixtures.js';
import { type TaxAddress } from '../models/TaxAddress.js';
import { TaxAddressField } from '../models/TaxAddressField.js';
import { type TaxZoneArea } from '../models/TaxZoneArea.js';
import { TaxZoneAreaEffect } from '../models/TaxZoneAreaEffect.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { isAddressInTaxZone } from './isAddressInTaxZone.js';

const INSIDE: Truth<TaxAddressField> = { holds: true, isDecided: true };
const OUTSIDE: Truth<TaxAddressField> = { holds: false, isDecided: true };

function buildUndecided(field: TaxAddressField): Truth<TaxAddressField> {
  return { isDecided: false, missing: [field] };
}

function buildPostalCodeAreas(postalCode: TaxZonePostalCode): TaxZoneArea[] {
  return [{ ...TaxZoneAreaFixtures.any, countryCode: 'US', postalCode }];
}

const MAINLAND_FIXTURE: TaxZoneArea[] = [
  TaxZoneAreaFixtures.any,
  TaxZoneAreaFixtures.withEffectExcludeAndProvinceCode,
];
const SPAIN_WITHOUT_CANARY_ISLANDS_FIXTURE: TaxZoneArea[] = [
  TaxZoneAreaFixtures.any,
  {
    ...TaxZoneAreaFixtures.withEffectExcludeAndProvinceCode,
    provinceCode: 'CN',
  },
];
const TENERIFE_FIXTURE: TaxZoneArea[] = [
  { ...TaxZoneAreaFixtures.any, provinceCode: 'TF' },
];
const BEVERLY_HILLS_FIXTURE: TaxZoneArea[] = [
  ...buildPostalCodeAreas({ type: TaxZonePostalCodeType.prefix, value: '902' }),
  {
    ...TaxZoneAreaFixtures.any,
    countryCode: 'US',
    effect: TaxZoneAreaEffect.exclude,
    postalCode: { type: TaxZonePostalCodeType.exact, value: '90210' },
  },
];
const RANGE_FIXTURE: TaxZoneArea[] = buildPostalCodeAreas({
  from: '10001',
  to: '10292',
  type: TaxZonePostalCodeType.range,
});
const CITY_FIXTURE: TaxZoneArea[] = [
  { ...TaxZoneAreaFixtures.any, city: 'Madrid' },
];

describe(isAddressInTaxZone, () => {
  describe.each<
    [string, TaxZoneArea[], Partial<TaxAddress>, Truth<TaxAddressField>]
  >([
    [
      'a province that is not excluded',
      MAINLAND_FIXTURE,
      { countryCode: 'ES', provinceCode: 'M' },
      INSIDE,
    ],
    [
      'an excluded province',
      MAINLAND_FIXTURE,
      { countryCode: 'ES', provinceCode: 'TF' },
      OUTSIDE,
    ],
    [
      'a province of an excluded region',
      SPAIN_WITHOUT_CANARY_ISLANDS_FIXTURE,
      { countryCode: 'ES', provinceCode: 'TF' },
      OUTSIDE,
    ],
    [
      'a province outside an excluded region',
      SPAIN_WITHOUT_CANARY_ISLANDS_FIXTURE,
      { countryCode: 'ES', provinceCode: 'M' },
      INSIDE,
    ],
    [
      'only the region of an included province',
      TENERIFE_FIXTURE,
      { countryCode: 'ES', provinceCode: 'CN' },
      buildUndecided(TaxAddressField.provinceCode),
    ],
    [
      'the code of an included province in another country',
      [{ ...TaxZoneAreaFixtures.any, provinceCode: 'CA' }],
      { countryCode: 'US', provinceCode: 'CA' },
      OUTSIDE,
    ],
    [
      'an unknown province that would decide',
      MAINLAND_FIXTURE,
      { countryCode: 'ES' },
      buildUndecided(TaxAddressField.provinceCode),
    ],
    [
      'an unknown province that would not decide',
      MAINLAND_FIXTURE,
      { countryCode: 'FR' },
      OUTSIDE,
    ],
    [
      'an unknown country',
      MAINLAND_FIXTURE,
      {},
      buildUndecided(TaxAddressField.countryCode),
    ],
    [
      'a postal code with the prefix',
      BEVERLY_HILLS_FIXTURE,
      { countryCode: 'US', postalCode: '90211' },
      INSIDE,
    ],
    [
      'an excluded postal code',
      BEVERLY_HILLS_FIXTURE,
      { countryCode: 'US', postalCode: '90210' },
      OUTSIDE,
    ],
    [
      'an unknown postal code',
      BEVERLY_HILLS_FIXTURE,
      { countryCode: 'US' },
      buildUndecided(TaxAddressField.postalCode),
    ],
    [
      'the last postal code of a range',
      RANGE_FIXTURE,
      { countryCode: 'US', postalCode: '10292' },
      INSIDE,
    ],
    [
      'a postal code after a range',
      RANGE_FIXTURE,
      { countryCode: 'US', postalCode: '10293' },
      OUTSIDE,
    ],
    [
      'a longer postal code between the ends of a range',
      RANGE_FIXTURE,
      { countryCode: 'US', postalCode: '100012' },
      OUTSIDE,
    ],
    [
      'a ZIP code of a range with four more digits',
      RANGE_FIXTURE,
      { countryCode: 'US', postalCode: '10001-1234' },
      INSIDE,
    ],
    [
      'an exact ZIP code with four more digits',
      buildPostalCodeAreas({
        type: TaxZonePostalCodeType.exact,
        value: '90210',
      }),
      { countryCode: 'US', postalCode: '90210-1234' },
      INSIDE,
    ],
    [
      'another ZIP code with the same first digits',
      buildPostalCodeAreas({
        type: TaxZonePostalCodeType.exact,
        value: '90210-1234',
      }),
      { countryCode: 'US', postalCode: '90210-9999' },
      OUTSIDE,
    ],
    [
      'a ZIP code without the four digits that would decide',
      buildPostalCodeAreas({
        type: TaxZonePostalCodeType.exact,
        value: '90210-1234',
      }),
      { countryCode: 'US', postalCode: '90210' },
      buildUndecided(TaxAddressField.postalCode),
    ],
    [
      'a postal code of a range in another format',
      RANGE_FIXTURE,
      { countryCode: 'US', postalCode: ' 1-0292' },
      INSIDE,
    ],
    [
      'an exact postal code in another case and without its space',
      buildPostalCodeAreas({
        type: TaxZonePostalCodeType.exact,
        value: 'SW1A 1AA',
      }),
      { countryCode: 'US', postalCode: 'sw1a1aa' },
      INSIDE,
    ],
    [
      'a postal code with the prefix in another case',
      buildPostalCodeAreas({
        type: TaxZonePostalCodeType.prefix,
        value: 'sw1a 1',
      }),
      { countryCode: 'US', postalCode: 'SW1A1AA' },
      INSIDE,
    ],
    [
      'a city with another case and spaces',
      CITY_FIXTURE,
      { city: ' madrid ', countryCode: 'ES' },
      INSIDE,
    ],
    [
      'a city whose accent is a character of its own',
      [{ ...TaxZoneAreaFixtures.any, city: 'M\u00e1laga' }],
      { city: 'Ma\u0301laga', countryCode: 'ES' },
      INSIDE,
    ],
    [
      'another city',
      CITY_FIXTURE,
      { city: 'Getafe', countryCode: 'ES' },
      OUTSIDE,
    ],
    [
      'an unknown city',
      CITY_FIXTURE,
      { countryCode: 'ES' },
      buildUndecided(TaxAddressField.city),
    ],
  ])(
    'having an address with %s',
    (
      _: string,
      areasFixture: TaxZoneArea[],
      addressFixture: Partial<TaxAddress>,
      expected: Truth<TaxAddressField>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isAddressInTaxZone(
            { areas: areasFixture },
            { ...TaxAddressFixtures.empty, ...addressFixture },
          );
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

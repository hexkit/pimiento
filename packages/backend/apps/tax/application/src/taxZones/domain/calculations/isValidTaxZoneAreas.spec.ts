import { beforeAll, describe, expect, it } from 'vitest';

import { TaxZoneAreaFixtures } from '../fixtures/TaxZoneAreaFixtures.js';
import { type TaxZoneArea } from '../models/TaxZoneArea.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { isValidTaxZoneAreas } from './isValidTaxZoneAreas.js';

describe(isValidTaxZoneAreas, () => {
  describe.each<[string, TaxZoneArea[], boolean]>([
    [
      'an included country and an excluded province',
      [
        TaxZoneAreaFixtures.any,
        TaxZoneAreaFixtures.withEffectExcludeAndProvinceCode,
      ],
      true,
    ],
    ['no areas', [], false],
    [
      'only an excluded area',
      [TaxZoneAreaFixtures.withEffectExcludeAndProvinceCode],
      false,
    ],
    [
      'a country code that is not assigned',
      [{ ...TaxZoneAreaFixtures.any, countryCode: 'ZZ' }],
      false,
    ],
    [
      'a province code of another country',
      [{ ...TaxZoneAreaFixtures.any, provinceCode: 'NY' }],
      false,
    ],
    ['a city', [{ ...TaxZoneAreaFixtures.any, city: 'Madrid' }], true],
    ['a blank city', [{ ...TaxZoneAreaFixtures.any, city: ' ' }], false],
    [
      'an exact postal code',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: { type: TaxZonePostalCodeType.exact, value: '28001' },
        },
      ],
      true,
    ],
    [
      'an empty postal code prefix',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: { type: TaxZonePostalCodeType.prefix, value: '' },
        },
      ],
      false,
    ],
    [
      'a postal code prefix with only a hyphen',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: { type: TaxZonePostalCodeType.prefix, value: '-' },
        },
      ],
      false,
    ],
    [
      'an exact postal code with a null character',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: { type: TaxZonePostalCodeType.exact, value: '28\0' },
        },
      ],
      false,
    ],
    [
      'a postal code range with ends written in different ways',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: {
            from: '100-0001',
            to: '1000099',
            type: TaxZonePostalCodeType.range,
          },
        },
      ],
      true,
    ],
    [
      'a postal code range',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: {
            from: '28001',
            to: '28080',
            type: TaxZonePostalCodeType.range,
          },
        },
      ],
      true,
    ],
    [
      'a postal code range with ends of different lengths',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: {
            from: '2800',
            to: '28080',
            type: TaxZonePostalCodeType.range,
          },
        },
      ],
      false,
    ],
    [
      'a postal code range that ends before it starts',
      [
        {
          ...TaxZoneAreaFixtures.any,
          postalCode: {
            from: '28080',
            to: '28001',
            type: TaxZonePostalCodeType.range,
          },
        },
      ],
      false,
    ],
  ])(
    'having %s',
    (_: string, areasFixture: TaxZoneArea[], expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxZoneAreas(areasFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

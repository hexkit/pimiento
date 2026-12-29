import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';

import { type TaxZoneAreaDraft } from '../models/TaxZoneAreaDraft.ts';
import { buildTaxZoneAreas } from './buildTaxZoneAreas.ts';

describe(buildTaxZoneAreas, () => {
  describe.each<[string, TaxZoneAreaDraft, TaxZoneArea[]]>([
    [
      'no country',
      {
        city: '',
        countryCodes: [],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'any',
        postalCodes: '',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [],
    ],
    [
      'a country',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'any',
        postalCodes: '',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [
        {
          city: null,
          countryCode: 'ES',
          effect: 'include',
          postalCode: null,
          provinceCode: null,
        },
      ],
    ],
    [
      'several countries',
      {
        city: 'Rome',
        countryCodes: ['FR', 'IT', 'PT'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'any',
        postalCodes: '',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [
        {
          city: null,
          countryCode: 'FR',
          effect: 'include',
          postalCode: null,
          provinceCode: null,
        },
        {
          city: null,
          countryCode: 'IT',
          effect: 'include',
          postalCode: null,
          provinceCode: null,
        },
        {
          city: null,
          countryCode: 'PT',
          effect: 'include',
          postalCode: null,
          provinceCode: null,
        },
      ],
    ],
    [
      'several provinces',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'exclude',
        postalCodeFrom: '',
        postalCodeKind: 'any',
        postalCodes: '',
        postalCodeTo: '',
        provinceCodes: ['GC', 'TF'],
      },
      [
        {
          city: null,
          countryCode: 'ES',
          effect: 'exclude',
          postalCode: null,
          provinceCode: 'GC',
        },
        {
          city: null,
          countryCode: 'ES',
          effect: 'exclude',
          postalCode: null,
          provinceCode: 'TF',
        },
      ],
    ],
    [
      'exact postal codes of a city',
      {
        city: ' Las Palmas ',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'exact',
        postalCodes: '35001, 35002\n\n35 003',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [
        {
          city: 'Las Palmas',
          countryCode: 'ES',
          effect: 'include',
          postalCode: { type: 'exact', value: '35001' },
          provinceCode: null,
        },
        {
          city: 'Las Palmas',
          countryCode: 'ES',
          effect: 'include',
          postalCode: { type: 'exact', value: '35002' },
          provinceCode: null,
        },
        {
          city: 'Las Palmas',
          countryCode: 'ES',
          effect: 'include',
          postalCode: { type: 'exact', value: '35 003' },
          provinceCode: null,
        },
      ],
    ],
    [
      'a postal code prefix',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'prefix',
        postalCodes: '35',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [
        {
          city: null,
          countryCode: 'ES',
          effect: 'include',
          postalCode: { type: 'prefix', value: '35' },
          provinceCode: null,
        },
      ],
    ],
    [
      'no postal codes',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'exact',
        postalCodes: ' , ',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [],
    ],
    [
      'a postal code range',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: ' 38000 ',
        postalCodeKind: 'range',
        postalCodes: '',
        postalCodeTo: '38999',
        provinceCodes: [],
      },
      [
        {
          city: null,
          countryCode: 'ES',
          effect: 'include',
          postalCode: { from: '38000', to: '38999', type: 'range' },
          provinceCode: null,
        },
      ],
    ],
    [
      'a range without its start',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'range',
        postalCodes: '',
        postalCodeTo: '38999',
        provinceCodes: [],
      },
      [],
    ],
    [
      'a range without its end',
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '38000',
        postalCodeKind: 'range',
        postalCodes: '',
        postalCodeTo: '',
        provinceCodes: [],
      },
      [],
    ],
  ])(
    'having %s',
    (_: string, inputFixture: TaxZoneAreaDraft, expected: TaxZoneArea[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxZoneAreas(inputFixture);
        });

        it('should return the areas', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

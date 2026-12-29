import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';

import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { type TaxZoneAreaDraft } from '../models/TaxZoneAreaDraft.ts';
import { buildTaxZoneAreaDraft } from './buildTaxZoneAreaDraft.ts';

describe(buildTaxZoneAreaDraft, () => {
  describe.each<[string, TaxZoneArea | undefined, TaxZoneAreaDraft]>([
    [
      'no area',
      undefined,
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
    ],
    [
      'a country',
      TaxZoneFixtures.anyArea,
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
    ],
    [
      'an excluded province',
      TaxZoneFixtures.anyExcludedArea,
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'exclude',
        postalCodeFrom: '',
        postalCodeKind: 'any',
        postalCodes: '',
        postalCodeTo: '',
        provinceCodes: ['GC'],
      },
    ],
    [
      'an exact postal code',
      TaxZoneFixtures.withPostalCodeExact,
      {
        city: 'Las Palmas',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '',
        postalCodeKind: 'exact',
        postalCodes: '35001',
        postalCodeTo: '',
        provinceCodes: ['GC'],
      },
    ],
    [
      'a postal code range',
      TaxZoneFixtures.withPostalCodeRange,
      {
        city: '',
        countryCodes: ['ES'],
        effect: 'include',
        postalCodeFrom: '38000',
        postalCodeKind: 'range',
        postalCodes: '',
        postalCodeTo: '38999',
        provinceCodes: [],
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: TaxZoneArea | undefined,
      expected: TaxZoneAreaDraft,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxZoneAreaDraft(inputFixture);
        });

        it('should return the draft', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { readTaxZoneArea } from './readTaxZoneArea.ts';

describe(readTaxZoneArea, () => {
  describe.each<[string, FormData, TaxZoneArea | undefined]>([
    [
      'a country',
      FormDataFixtures.withFields([
        ['areas.0.effect', 'include'],
        ['areas.0.countryCode', 'ES'],
        ['areas.0.city', ''],
        ['areas.0.provinceCode', ''],
      ]),
      TaxZoneFixtures.anyArea,
    ],
    [
      'an excluded province',
      FormDataFixtures.withFields([
        ['areas.0.effect', 'exclude'],
        ['areas.0.countryCode', 'ES'],
        ['areas.0.provinceCode', 'GC'],
      ]),
      TaxZoneFixtures.anyExcludedArea,
    ],
    [
      'an exact postal code',
      FormDataFixtures.withFields([
        ['areas.0.effect', 'include'],
        ['areas.0.countryCode', 'ES'],
        ['areas.0.city', 'Las Palmas'],
        ['areas.0.provinceCode', 'GC'],
        ['areas.0.postalCodeKind', 'exact'],
        ['areas.0.postalCode', '35001'],
      ]),
      TaxZoneFixtures.withPostalCodeExact,
    ],
    [
      'a postal code prefix',
      FormDataFixtures.withFields([
        ['areas.0.effect', 'include'],
        ['areas.0.countryCode', 'ES'],
        ['areas.0.postalCodeKind', 'prefix'],
        ['areas.0.postalCode', '35'],
      ]),
      TaxZoneFixtures.withPostalCodePrefix,
    ],
    [
      'a postal code range',
      FormDataFixtures.withFields([
        ['areas.0.effect', 'include'],
        ['areas.0.countryCode', 'ES'],
        ['areas.0.postalCodeKind', 'range'],
        ['areas.0.postalCodeFrom', '38000'],
        ['areas.0.postalCodeTo', '38999'],
      ]),
      TaxZoneFixtures.withPostalCodeRange,
    ],
    [
      'no effect',
      FormDataFixtures.withFields([['areas.0.countryCode', 'ES']]),
      undefined,
    ],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxZoneArea | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxZoneArea(inputFixture, 'areas.0');
        });

        it('should return the area', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

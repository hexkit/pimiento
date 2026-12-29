import { beforeAll, describe, expect, it } from 'vitest';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { type TaxSettings } from '../models/TaxSettings.ts';
import { readTaxSettings } from './readTaxSettings.ts';

describe(readTaxSettings, () => {
  describe.each<[string, FormData, TaxSettings | undefined]>([
    [
      'every setting',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['effect', 'charge'],
        ['isNeverIncluded', 'true'],
        ['place', 'destination'],
        ['roundingLevel', 'line'],
        ['roundingMode', 'half-up'],
        ['taxZoneId', 'zone-id'],
      ]),
      {
        effect: 'charge',
        isNeverIncluded: true,
        name: 'VAT',
        place: 'destination',
        rounding: { level: 'line', mode: 'half-up' },
        taxZoneId: 'zone-id',
      },
    ],
    [
      'no effect',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['isNeverIncluded', 'true'],
        ['place', 'destination'],
        ['roundingLevel', 'line'],
        ['roundingMode', 'half-up'],
        ['taxZoneId', 'zone-id'],
      ]),
      undefined,
    ],
    [
      'no place',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['effect', 'charge'],
        ['isNeverIncluded', 'true'],
        ['roundingLevel', 'line'],
        ['roundingMode', 'half-up'],
        ['taxZoneId', 'zone-id'],
      ]),
      undefined,
    ],
    [
      'no roundingLevel',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['effect', 'charge'],
        ['isNeverIncluded', 'true'],
        ['place', 'destination'],
        ['roundingMode', 'half-up'],
        ['taxZoneId', 'zone-id'],
      ]),
      undefined,
    ],
    [
      'no roundingMode',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['effect', 'charge'],
        ['isNeverIncluded', 'true'],
        ['place', 'destination'],
        ['roundingLevel', 'line'],
        ['taxZoneId', 'zone-id'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxSettings | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxSettings(inputFixture);
        });

        it('should return the settings', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

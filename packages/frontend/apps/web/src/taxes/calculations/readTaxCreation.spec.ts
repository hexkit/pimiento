import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxCreation } from './readTaxCreation.ts';

describe(readTaxCreation, () => {
  describe.each<[string, FormData, TaxCreation | undefined]>([
    [
      'a scope',
      FormDataFixtures.withFields([
        ['scope', 'order'],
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
        scope: 'order',
        taxZoneId: 'zone-id',
      },
    ],
    [
      'no scope',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['effect', 'charge'],
        ['isNeverIncluded', 'true'],
        ['place', 'destination'],
        ['roundingLevel', 'line'],
        ['roundingMode', 'half-up'],
        ['taxZoneId', 'zone-id'],
      ]),
      undefined,
    ],
    [
      'no settings',
      FormDataFixtures.withFields([['scope', 'order']]),
      undefined,
    ],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxCreation | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxCreation(inputFixture);
        });

        it('should return the tax', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

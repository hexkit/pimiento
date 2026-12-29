import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { readTaxZoneCreation } from './readTaxZoneCreation.ts';

describe(readTaxZoneCreation, () => {
  describe.each<[string, FormData, TaxZoneCreation | undefined]>([
    [
      'areas',
      FormDataFixtures.withFields([
        ['name', ' Spain '],
        ['areas.keys', '0'],
        ['areas.0.effect', 'include'],
        ['areas.0.countryCode', 'ES'],
      ]),
      { areas: [TaxZoneFixtures.anyArea], name: 'Spain' },
    ],
    ['no areas', FormDataFixtures.withFields([['name', 'Spain']]), undefined],
    [
      'an invalid area',
      FormDataFixtures.withFields([
        ['name', 'Spain'],
        ['areas.keys', '0'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxZoneCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxZoneCreation(inputFixture);
        });

        it('should return the tax zone', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

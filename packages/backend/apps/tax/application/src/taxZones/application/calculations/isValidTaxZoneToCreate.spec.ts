import { beforeAll, describe, expect, it } from 'vitest';

import { TaxZoneCommandFixtures } from '../fixtures/TaxZoneCommandFixtures.js';
import { type TaxZoneToCreate } from '../models/TaxZoneToCreate.js';
import { isValidTaxZoneToCreate } from './isValidTaxZoneToCreate.js';

describe(isValidTaxZoneToCreate, () => {
  describe.each<[string, TaxZoneToCreate, boolean]>([
    ['a name and areas', TaxZoneCommandFixtures.anyToCreate, true],
    [
      'a blank name',
      { ...TaxZoneCommandFixtures.anyToCreate, name: ' ' },
      false,
    ],
    ['no areas', { ...TaxZoneCommandFixtures.anyToCreate, areas: [] }, false],
  ])(
    'having %s',
    (_: string, taxZoneFixture: TaxZoneToCreate, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxZoneToCreate(taxZoneFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

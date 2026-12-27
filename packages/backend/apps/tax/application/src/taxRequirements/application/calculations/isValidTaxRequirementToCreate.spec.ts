import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementActor } from '../../domain/models/TaxRequirementActor.js';
import { TaxRequirementCommandFixtures } from '../fixtures/TaxRequirementCommandFixtures.js';
import { type TaxRequirementToCreate } from '../models/TaxRequirementToCreate.js';
import { isValidTaxRequirementToCreate } from './isValidTaxRequirementToCreate.js';

describe(isValidTaxRequirementToCreate, () => {
  describe.each<[string, TaxRequirementToCreate, boolean]>([
    ['a name and steps', TaxRequirementCommandFixtures.anyToCreate, true],
    [
      'a blank name',
      { ...TaxRequirementCommandFixtures.anyToCreate, name: ' ' },
      false,
    ],
    [
      'a step with a blank name',
      {
        ...TaxRequirementCommandFixtures.anyToCreate,
        steps: [
          { actor: TaxRequirementActor.buyer, instructions: null, name: '' },
        ],
      },
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      taxRequirementFixture: TaxRequirementToCreate,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxRequirementToCreate(taxRequirementFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

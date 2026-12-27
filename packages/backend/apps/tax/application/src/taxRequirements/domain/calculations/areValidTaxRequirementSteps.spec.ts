import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementActor } from '../models/TaxRequirementActor.js';
import { type TaxRequirementStep } from '../models/TaxRequirementStep.js';
import { areValidTaxRequirementSteps } from './areValidTaxRequirementSteps.js';

const STEP_FIXTURE: TaxRequirementStep = {
  actor: TaxRequirementActor.buyer,
  instructions: 'Ask the tax agency',
  name: 'Request the recognition',
};

describe(areValidTaxRequirementSteps, () => {
  describe.each<[string, TaxRequirementStep[], boolean]>([
    ['no steps', [], true],
    ['a step', [STEP_FIXTURE], true],
    [
      'a step without instructions',
      [{ ...STEP_FIXTURE, instructions: null }],
      true,
    ],
    ['a step with a blank name', [{ ...STEP_FIXTURE, name: ' ' }], false],
    [
      'a step with instructions that cannot be stored',
      [{ ...STEP_FIXTURE, instructions: '\0' }],
      false,
    ],
  ])(
    'having %s',
    (_: string, stepsFixture: TaxRequirementStep[], expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidTaxRequirementSteps(stepsFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

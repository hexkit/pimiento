import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRequirementStep } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxRequirementStep } from './readTaxRequirementStep.ts';

describe(readTaxRequirementStep, () => {
  describe.each<[string, FormData, TaxRequirementStep | undefined]>([
    [
      'instructions',
      FormDataFixtures.withFields([
        ['step.actor', 'buyer'],
        ['step.instructions', 'Now'],
        ['step.name', ' Send it '],
      ]),
      { actor: 'buyer', instructions: 'Now', name: 'Send it' },
    ],
    [
      'no instructions',
      FormDataFixtures.withFields([
        ['step.actor', 'store'],
        ['step.instructions', ''],
        ['step.name', 'Check it'],
      ]),
      { actor: 'store', instructions: null, name: 'Check it' },
    ],
    [
      'no actor',
      FormDataFixtures.withFields([['step.name', 'Check it']]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxRequirementStep | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRequirementStep(inputFixture, 'step');
        });

        it('should return the step', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementActor } from '@pimiento/backend-tax-application';
import {
  TaxRequirementActor as TaxRequirementActorMessage,
  type TaxRequirementStep as TaxRequirementStepMessage,
} from '@pimiento/backend-tax-grpc';

import { readTaxRequirementStep } from './readTaxRequirementStep.js';

describe(readTaxRequirementStep, () => {
  describe.each<[string, TaxRequirementStepMessage, unknown]>([
    [
      'no instructions',
      {
        actor: TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_STORE,
        name: 'Check',
      },
      { actor: TaxRequirementActor.store, instructions: null, name: 'Check' },
    ],
    [
      'instructions',
      {
        actor: TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_BUYER,
        instructions: 'How',
        name: 'Send',
      },
      { actor: TaxRequirementActor.buyer, instructions: 'How', name: 'Send' },
    ],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: TaxRequirementStepMessage,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRequirementStep(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import {
  type TaxRequirement,
  TaxRequirementActor,
} from '@pimiento/backend-tax-application';
import { TaxRequirementActor as TaxRequirementActorMessage } from '@pimiento/backend-tax-grpc';

import { TaxRequirementGrpcFixtures } from '../fixtures/TaxRequirementGrpcFixtures.js';
import { buildTaxRequirementMessage } from './buildTaxRequirementMessage.js';

describe(buildTaxRequirementMessage, () => {
  describe.each<[string, TaxRequirement, unknown]>([
    [
      'a taxRequirement',
      TaxRequirementGrpcFixtures.taxRequirement,
      TaxRequirementGrpcFixtures.taxRequirementMessage,
    ],
    [
      'a step without instructions',
      {
        ...TaxRequirementGrpcFixtures.taxRequirement,
        steps: [
          {
            actor: TaxRequirementActor.buyer,
            instructions: null,
            name: 'Form',
          },
        ],
      },
      {
        ...TaxRequirementGrpcFixtures.taxRequirementMessage,
        steps: [
          {
            actor: TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_BUYER,
            instructions: undefined,
            name: 'Form',
          },
        ],
      },
    ],
  ])(
    'having %s',
    (_: string, taxRequirementFixture: TaxRequirement, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxRequirementMessage(taxRequirementFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

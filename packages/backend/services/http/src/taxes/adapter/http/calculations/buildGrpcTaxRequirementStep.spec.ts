import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementActor } from '@pimiento/backend-tax-grpc';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcTaxRequirementStep } from './buildGrpcTaxRequirementStep.js';

describe(buildGrpcTaxRequirementStep, () => {
  describe('having the steps of a tax requirement', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = TaxFixtures.anyHttpTaxRequirement.steps.map(
          buildGrpcTaxRequirementStep,
        );
      });

      it('should return the steps', () => {
        expect(result).toStrictEqual(TaxFixtures.anyTaxRequirement.steps);
      });
    });
  });

  describe('having no instructions', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRequirementStep({
          actor: 'authority',
          name: 'Approve it',
        });
      });

      it('should return the instructions unset', () => {
        expect(result).toStrictEqual({
          actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_AUTHORITY,
          instructions: undefined,
          name: 'Approve it',
        });
      });
    });
  });
});

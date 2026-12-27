import { beforeAll, describe, expect, it } from 'vitest';

import { type CreateTaxRequirement } from '@pimiento/backend-tax-grpc';

import { TaxRequirementGrpcFixtures } from '../fixtures/TaxRequirementGrpcFixtures.js';
import { readTaxRequirementToCreate } from './readTaxRequirementToCreate.js';

describe(readTaxRequirementToCreate, () => {
  describe.each<[string, CreateTaxRequirement, unknown]>([
    [
      'a message',
      TaxRequirementGrpcFixtures.createTaxRequirement,
      TaxRequirementGrpcFixtures.taxRequirementToCreate,
    ],
  ])(
    'having %s',
    (_: string, messageFixture: CreateTaxRequirement, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRequirementToCreate(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

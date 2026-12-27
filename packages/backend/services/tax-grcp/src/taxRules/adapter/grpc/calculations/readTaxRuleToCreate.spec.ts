import { beforeAll, describe, expect, it } from 'vitest';

import { type CreateTaxRule } from '@pimiento/backend-tax-grpc';

import { TaxRuleGrpcFixtures } from '../fixtures/TaxRuleGrpcFixtures.js';
import { readTaxRuleToCreate } from './readTaxRuleToCreate.js';

describe(readTaxRuleToCreate, () => {
  describe.each<[string, CreateTaxRule, unknown]>([
    [
      'a message',
      TaxRuleGrpcFixtures.createTaxRule,
      TaxRuleGrpcFixtures.taxRuleToCreate,
    ],
  ])(
    'having %s',
    (_: string, messageFixture: CreateTaxRule, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRuleToCreate(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

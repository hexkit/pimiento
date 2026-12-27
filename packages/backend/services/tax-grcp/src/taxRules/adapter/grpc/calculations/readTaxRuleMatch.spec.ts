import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRuleMatch as TaxRuleMatchMessage } from '@pimiento/backend-tax-grpc';

import { TaxRuleGrpcFixtures } from '../fixtures/TaxRuleGrpcFixtures.js';
import { readTaxRuleMatch } from './readTaxRuleMatch.js';

describe(readTaxRuleMatch, () => {
  describe.each<[string, TaxRuleMatchMessage | undefined, unknown]>([
    [
      'no match',
      undefined,
      { conditions: [], taxClassIds: [], taxRequirementIds: [] },
    ],
    [
      'a match',
      TaxRuleGrpcFixtures.createTaxRule.match,
      TaxRuleGrpcFixtures.taxRuleToCreate.match,
    ],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: TaxRuleMatchMessage | undefined,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRuleMatch(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

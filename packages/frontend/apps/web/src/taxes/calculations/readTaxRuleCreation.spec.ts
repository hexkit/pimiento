import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRuleCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxRuleCreation } from './readTaxRuleCreation.ts';

describe(readTaxRuleCreation, () => {
  describe.each<[string, FormData, TaxRuleCreation | undefined]>([
    [
      'only what is required',
      FormDataFixtures.withFields([
        ['name', ' Reduced '],
        ['rank', '30'],
        ['treatment.kind', 'follow-items'],
      ]),
      {
        match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
        name: 'Reduced',
        rank: 30,
        treatment: { type: 'follow-items' },
        validity: { from: null, to: null },
      },
    ],
    [
      'everything',
      FormDataFixtures.withFields([
        ['name', ' Reduced '],
        ['rank', '30'],
        ['treatment.kind', 'follow-items'],
        ['taxClassIds', 'a'],
        ['taxRequirementIds', 'b'],
        ['validFrom', '2027-01-01'],
        ['validTo', '2028-01-01'],
        ['conditions.keys', '0'],
        ['conditions.0.type', 'buyer-kind'],
        ['conditions.0.buyerKind', 'business'],
      ]),
      {
        match: {
          conditions: [{ buyerKind: 'business', type: 'buyer-kind' }],
          taxClassIds: ['a'],
          taxRequirementIds: ['b'],
        },
        name: 'Reduced',
        rank: 30,
        treatment: { type: 'follow-items' },
        validity: { from: '2027-01-01', to: '2028-01-01' },
      },
    ],
    [
      'an invalid condition',
      FormDataFixtures.withFields([
        ['name', ' Reduced '],
        ['rank', '30'],
        ['treatment.kind', 'follow-items'],
        ['conditions.keys', '0'],
      ]),
      undefined,
    ],
    [
      'an invalid rank',
      FormDataFixtures.withFields([
        ['name', 'a'],
        ['rank', 'x'],
        ['treatment.kind', 'follow-items'],
      ]),
      undefined,
    ],
    [
      'no treatment',
      FormDataFixtures.withFields([
        ['name', 'a'],
        ['rank', '1'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxRuleCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRuleCreation(inputFixture);
        });

        it('should return the tax rule', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

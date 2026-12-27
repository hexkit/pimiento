import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRuleValidity as TaxRuleValidityMessage } from '@pimiento/backend-tax-grpc';

import { readTaxRuleValidity } from './readTaxRuleValidity.js';

describe(readTaxRuleValidity, () => {
  describe.each<[string, TaxRuleValidityMessage | undefined, unknown]>([
    ['no validity', undefined, { from: null, to: null }],
    ['an open end', { from: '2026-01-01' }, { from: '2026-01-01', to: null }],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: TaxRuleValidityMessage | undefined,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRuleValidity(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

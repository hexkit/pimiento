import { beforeAll, describe, expect, it } from 'vitest';

import {
  type TaxOption,
  UnknownTaxFactType,
} from '@pimiento/backend-tax-application';

import { buildTaxOptionMessage } from './buildTaxOptionMessage.js';

describe(buildTaxOptionMessage, () => {
  describe.each<[string, TaxOption, unknown]>([
    [
      'assumptions of the whole order',
      {
        assumptions: [
          {
            isMet: false,
            lineId: null,
            taxRequirementId: 'vat',
            type: UnknownTaxFactType.requirement,
          },
        ],
        grossAmount: { decimals: 2, value: 21n },
        netAmount: { decimals: 2, value: 21n },
        notices: [],
        taxes: [],
        withheldAmount: { decimals: 2, value: 21n },
      },
      {
        assumptions: [
          {
            assumption: {
              $case: 'requirement',
              requirement: {
                lineId: undefined,
                met: false,
                taxRequirementId: 'vat',
              },
            },
          },
        ],
        grossAmount: { decimals: 2, value: 21n },
        netAmount: { decimals: 2, value: 21n },
        notices: [],
        taxes: [],
        withheldAmount: { decimals: 2, value: 21n },
      },
    ],
  ])('having %s', (_: string, optionFixture: TaxOption, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxOptionMessage(optionFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import {
  type TaxAttributeValue,
  TaxAttributeValueType,
} from '@pimiento/backend-tax-application';
import { type TaxAttributeValue as TaxAttributeValueMessage } from '@pimiento/backend-tax-grpc';

import { readTaxAttributes } from './readTaxAttributes.js';

describe(readTaxAttributes, () => {
  describe.each<[string, Record<string, TaxAttributeValueMessage>, unknown]>([
    [
      'attributes of every type',
      {
        cost: {
          value: { $case: 'number', number: { decimals: 2, value: 21n } },
        },
        reused: { value: { $case: 'flag', flag: false } },
        scheme: { value: { $case: 'text', text: 'margin' } },
      },
      new Map<string, TaxAttributeValue>([
        [
          'cost',
          {
            type: TaxAttributeValueType.number,
            value: { decimals: 2, value: 21n },
          },
        ],
        ['reused', { type: TaxAttributeValueType.flag, value: false }],
        ['scheme', { type: TaxAttributeValueType.text, value: 'margin' }],
      ]),
    ],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: Record<string, TaxAttributeValueMessage>,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxAttributes(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

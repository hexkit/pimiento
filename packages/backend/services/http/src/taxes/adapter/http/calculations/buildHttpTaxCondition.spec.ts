import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxCondition as HttpTaxCondition } from '@pimiento/backend-http';
import {
  TaxAttributeSubject,
  type TaxCondition,
} from '@pimiento/backend-tax-grpc';

import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.js';
import { buildHttpTaxCondition } from './buildHttpTaxCondition.js';

describe(buildHttpTaxCondition, () => {
  describe.each<[string, HttpTaxCondition, TaxCondition]>(
    TaxConditionFixtures.every,
  )(
    'having %s',
    (_: string, httpFixture: HttpTaxCondition, grpcFixture: TaxCondition) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpTaxCondition(grpcFixture);
        });

        it('should return the same condition', () => {
          expect(result).toStrictEqual(httpFixture);
        });
      });
    },
  );

  describe.each<[string, TaxCondition, string]>([
    ['no condition', {}, 'a tax condition'],
    [
      'an order amount without a range',
      {
        condition: {
          $case: 'orderAmount',
          orderAmount: { currencyCode: 'eur' },
        },
      },
      'the range of a tax condition',
    ],
    [
      'an attribute without a test',
      {
        condition: {
          $case: 'attribute',
          attribute: {
            key: 'cost',
            subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
          },
        },
      },
      'the test of a tax condition',
    ],
  ])(
    'having %s',
    (_: string, grpcFixture: TaxCondition, expectedField: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            buildHttpTaxCondition(grpcFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        it('should throw an Error', () => {
          expect(result).toStrictEqual(
            new Error(`The tax service answered without ${expectedField}`),
          );
        });
      });
    },
  );
});

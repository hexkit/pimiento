import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxConditionCreation } from '@pimiento/backend-http';
import { type TaxCondition } from '@pimiento/backend-tax-grpc';

import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.js';
import { buildGrpcTaxCondition } from './buildGrpcTaxCondition.js';

describe(buildGrpcTaxCondition, () => {
  describe.each<[string, TaxConditionCreation, TaxCondition]>(
    TaxConditionFixtures.every,
  )(
    'having %s',
    (
      _: string,
      httpFixture: TaxConditionCreation,
      grpcFixture: TaxCondition,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGrpcTaxCondition(httpFixture);
        });

        it('should return the same condition', () => {
          expect(result).toStrictEqual(grpcFixture);
        });
      });
    },
  );

  describe('having a range without an end', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxCondition({
          currencyCode: 'eur',
          range: { from: { decimals: 0, value: 1 } },
          type: 'order-amount',
        });
      });

      it('should return the missing fields unset', () => {
        expect(result).toStrictEqual({
          condition: {
            $case: 'orderAmount',
            orderAmount: {
              currencyCode: 'eur',
              range: { from: { decimals: 0, value: 1n }, to: undefined },
            },
          },
        });
      });
    });
  });
});

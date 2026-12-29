import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxTreatmentCreation } from '@pimiento/backend-http';
import { type TaxTreatment } from '@pimiento/backend-tax-grpc';

import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.js';
import { buildGrpcTaxTreatment } from './buildGrpcTaxTreatment.js';

describe(buildGrpcTaxTreatment, () => {
  describe.each<[string, TaxTreatmentCreation, TaxTreatment]>(
    TaxTreatmentFixtures.every,
  )(
    'having %s',
    (
      _: string,
      httpFixture: TaxTreatmentCreation,
      grpcFixture: TaxTreatment,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGrpcTaxTreatment(httpFixture);
        });

        it('should return the same treatment', () => {
          expect(result).toStrictEqual(grpcFixture);
        });
      });
    },
  );

  describe('having a flat rate without the optional fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxTreatment({
          formula: {
            rate: { rate: { decimals: 2, value: 21 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        });
      });

      it('should return the missing fields unset', () => {
        expect(result).toStrictEqual({
          treatment: {
            $case: 'taxed',
            taxed: {
              formula: {
                $case: 'percentage',
                percentage: {
                  baseMultiplier: undefined,
                  deductionAttributeKey: undefined,
                  rate: { $case: 'flat', flat: { decimals: 2, value: 21n } },
                  rateIncludesItself: false,
                },
              },
            },
          },
        });
      });
    });
  });
});

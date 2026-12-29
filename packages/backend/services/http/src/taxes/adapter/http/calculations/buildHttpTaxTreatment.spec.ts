import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxTreatment as HttpTaxTreatment } from '@pimiento/backend-http';
import { type TaxTreatment } from '@pimiento/backend-tax-grpc';

import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.js';
import { buildHttpTaxTreatment } from './buildHttpTaxTreatment.js';

describe(buildHttpTaxTreatment, () => {
  describe.each<[string, HttpTaxTreatment, TaxTreatment]>(
    TaxTreatmentFixtures.every,
  )(
    'having %s',
    (_: string, httpFixture: HttpTaxTreatment, grpcFixture: TaxTreatment) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpTaxTreatment(grpcFixture);
        });

        it('should return the same treatment', () => {
          expect(result).toStrictEqual(httpFixture);
        });
      });
    },
  );

  describe.each<[string, TaxTreatment, string]>([
    ['no treatment', {}, 'the treatment of a tax rule'],
    [
      'no formula',
      { treatment: { $case: 'taxed', taxed: {} } },
      'the formula of a tax rule',
    ],
    [
      'no rate',
      {
        treatment: {
          $case: 'taxed',
          taxed: {
            formula: {
              $case: 'percentage',
              percentage: { rateIncludesItself: false },
            },
          },
        },
      },
      'the rate of a tax rule',
    ],
  ])(
    'having %s',
    (_: string, grpcFixture: TaxTreatment, expectedField: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            buildHttpTaxTreatment(grpcFixture);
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

import { beforeAll, describe, expect, it } from 'vitest';

import { type Tax } from '@pimiento/backend-tax-application';

import { TaxGrpcFixtures } from '../fixtures/TaxGrpcFixtures.js';
import { buildTaxMessage } from './buildTaxMessage.js';

describe(buildTaxMessage, () => {
  describe.each<[string, Tax, unknown]>([
    ['a tax', TaxGrpcFixtures.tax, TaxGrpcFixtures.taxMessage],
  ])('having %s', (_: string, taxFixture: Tax, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxMessage(taxFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

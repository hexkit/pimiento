import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxClass } from '@pimiento/backend-tax-application';

import { TaxClassGrpcFixtures } from '../fixtures/TaxClassGrpcFixtures.js';
import { buildTaxClassMessage } from './buildTaxClassMessage.js';

describe(buildTaxClassMessage, () => {
  describe.each<[string, TaxClass, unknown]>([
    [
      'a taxClass',
      TaxClassGrpcFixtures.taxClass,
      TaxClassGrpcFixtures.taxClassMessage,
    ],
  ])('having %s', (_: string, taxClassFixture: TaxClass, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxClassMessage(taxClassFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

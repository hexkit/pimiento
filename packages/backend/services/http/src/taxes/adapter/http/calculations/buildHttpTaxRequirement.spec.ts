import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildHttpTaxRequirement } from './buildHttpTaxRequirement.js';

describe(buildHttpTaxRequirement, () => {
  describe('having tax requirement', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTaxRequirement(TaxFixtures.anyTaxRequirement);
      });

      it('should return the tax requirement', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxRequirement);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTaxRequirement(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without a tax requirement'),
        );
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildHttpTax } from './buildHttpTax.js';

describe(buildHttpTax, () => {
  describe('having a tax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTax(TaxFixtures.anyTax);
      });

      it('should return the tax', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTax);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTax(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without a tax'),
        );
      });
    });
  });

  describe('having a tax without a rounding', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTax({ ...TaxFixtures.anyTax, rounding: undefined });
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without the rounding of a tax'),
        );
      });
    });
  });
});

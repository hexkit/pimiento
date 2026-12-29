import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildHttpTaxZone } from './buildHttpTaxZone.js';

describe(buildHttpTaxZone, () => {
  describe('having tax zone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTaxZone(TaxFixtures.anyTaxZone);
      });

      it('should return the tax zone', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxZone);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTaxZone(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without a tax zone'),
        );
      });
    });
  });
});

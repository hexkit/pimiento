import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildHttpTaxClass } from './buildHttpTaxClass.js';

describe(buildHttpTaxClass, () => {
  describe('having a tax class', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTaxClass(TaxFixtures.anyTaxClass);
      });

      it('should return the id, the name and the store id', () => {
        expect(result).toStrictEqual({
          id: TaxFixtures.anyTaxClass.id,
          name: TaxFixtures.anyTaxClass.name,
          storeId: TaxFixtures.anyTaxClass.storeId,
        });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTaxClass(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax class service answered without a tax class'),
        );
      });
    });
  });
});

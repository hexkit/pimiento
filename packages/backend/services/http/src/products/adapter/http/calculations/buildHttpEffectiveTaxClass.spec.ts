import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpEffectiveTaxClass } from './buildHttpEffectiveTaxClass.js';

describe(buildHttpEffectiveTaxClass, () => {
  describe('having an effective tax class', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpEffectiveTaxClass(
          ProductFixtures.anyProductCategory.effectiveTaxClass,
        );
      });

      it('should return the effective tax class', () => {
        expect(result).toStrictEqual(
          ProductFixtures.anyHttpProductCategory.effectiveTaxClass,
        );
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpEffectiveTaxClass(undefined);
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });
});

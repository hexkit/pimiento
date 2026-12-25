import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpPhysicalAttributes } from './buildHttpPhysicalAttributes.js';

describe(buildHttpPhysicalAttributes, () => {
  describe('having every physical attribute', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpPhysicalAttributes(
          ProductFixtures.anyPhysicalAttributes,
        );
      });

      it('should return the physical attributes', () => {
        expect(result).toStrictEqual(ProductFixtures.anyPhysicalAttributes);
      });
    });
  });

  describe('having no physical attributes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpPhysicalAttributes({});
      });

      it('should return null for each', () => {
        expect(result).toStrictEqual(
          ProductFixtures.httpPhysicalAttributesWithNulls,
        );
      });
    });
  });
});

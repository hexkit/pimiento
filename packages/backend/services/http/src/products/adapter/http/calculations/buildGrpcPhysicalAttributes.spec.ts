import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildGrpcPhysicalAttributes } from './buildGrpcPhysicalAttributes.js';

describe(buildGrpcPhysicalAttributes, () => {
  describe('having every physical attribute and another field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcPhysicalAttributes({
          ...ProductFixtures.anyPhysicalAttributes,
          ...{ title: 'Plain shirt' },
        });
      });

      it('should return only the physical attributes', () => {
        expect(result).toStrictEqual(ProductFixtures.anyPhysicalAttributes);
      });
    });
  });

  describe('having no physical attributes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcPhysicalAttributes({});
      });

      it('should return every physical attribute unset', () => {
        expect(result).toStrictEqual({
          height: undefined,
          hsCode: undefined,
          length: undefined,
          material: undefined,
          midCode: undefined,
          originCountry: undefined,
          weight: undefined,
          width: undefined,
        });
      });
    });
  });
});

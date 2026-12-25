import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildGrpcPhysicalAttributesUpdate } from './buildGrpcPhysicalAttributesUpdate.js';

describe(buildGrpcPhysicalAttributesUpdate, () => {
  describe('having every physical attribute', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcPhysicalAttributesUpdate(
          ProductFixtures.anyPhysicalAttributes,
        );
      });

      it('should return a value for each', () => {
        expect(result).toStrictEqual({
          height: { value: 70.5 },
          hsCode: { value: '6109.10' },
          length: { value: 50 },
          material: { value: 'Cotton' },
          midCode: { value: 'ESACMOUT12MAD' },
          originCountry: { value: 'ES' },
          weight: { value: 180 },
          width: { value: 2 },
        });
      });
    });
  });

  describe('having null physical attributes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcPhysicalAttributesUpdate(
          ProductFixtures.httpPhysicalAttributesWithNulls,
        );
      });

      it('should clear each', () => {
        expect(result).toStrictEqual({
          height: {},
          hsCode: {},
          length: {},
          material: {},
          midCode: {},
          originCountry: {},
          weight: {},
          width: {},
        });
      });
    });
  });

  describe('having no physical attributes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcPhysicalAttributesUpdate({});
      });

      it('should leave each unchanged', () => {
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

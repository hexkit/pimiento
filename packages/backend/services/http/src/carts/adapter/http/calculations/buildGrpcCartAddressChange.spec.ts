import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { buildGrpcCartAddressChange } from './buildGrpcCartAddressChange.js';

describe(buildGrpcCartAddressChange, () => {
  describe('having no address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCartAddressChange(undefined);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having a null address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCartAddressChange(null);
      });

      it('should return a change without a value', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('having an address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCartAddressChange(CartFixtures.anyAddressCreation);
      });

      it('should return a change with the address', () => {
        expect(result).toStrictEqual({ value: CartFixtures.anyAddress });
      });
    });
  });
});

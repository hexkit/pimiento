import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { buildGrpcCartAddress } from './buildGrpcCartAddress.js';

describe(buildGrpcCartAddress, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCartAddress(CartFixtures.anyAddressCreation);
      });

      it('should return the address', () => {
        expect(result).toStrictEqual(CartFixtures.anyAddress);
      });
    });
  });

  describe('having null fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCartAddress({
          ...CartFixtures.anyAddressCreationWithRequiredFieldsOnly,
          address2: null,
          company: null,
          phone: null,
          postalCode: null,
          provinceCode: null,
        });
      });

      it('should leave them unset', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.anyAddressWithRequiredFieldsOnly,
          address2: undefined,
          company: undefined,
          phone: undefined,
          postalCode: undefined,
          provinceCode: undefined,
        });
      });
    });
  });

  describe('having missing fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCartAddress(
          CartFixtures.anyAddressCreationWithRequiredFieldsOnly,
        );
      });

      it('should leave them unset', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.anyAddressWithRequiredFieldsOnly,
          address2: undefined,
          company: undefined,
          phone: undefined,
          postalCode: undefined,
          provinceCode: undefined,
        });
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { buildHttpCartAddress } from './buildHttpCartAddress.js';

describe(buildHttpCartAddress, () => {
  describe('having no address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCartAddress(undefined);
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });

  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCartAddress(CartFixtures.anyAddress);
      });

      it('should return the address', () => {
        expect(result).toStrictEqual(CartFixtures.anyHttpAddress);
      });
    });
  });

  describe('having the required fields only', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCartAddress(
          CartFixtures.anyAddressWithRequiredFieldsOnly,
        );
      });

      it('should return null for the unset fields', () => {
        expect(result).toStrictEqual(
          CartFixtures.anyHttpAddressWithRequiredFieldsOnly,
        );
      });
    });
  });
});

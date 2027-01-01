import { beforeAll, describe, expect, it } from 'vitest';

import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { buildCartAddressChange } from './buildCartAddressChange.js';

describe(buildCartAddressChange, () => {
  describe('having nothing', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddressChange(undefined);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having no value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddressChange({});
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });

  describe('having a value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddressChange({
          value: {
            address1: 'Calle Mayor 1',
            address2: '3B',
            city: 'Madrid',
            company: 'Pimiento',
            countryCode: 'ES',
            firstName: 'Mina',
            lastName: 'Prieto',
            phone: '+34 600 000 000',
            postalCode: '28013',
            provinceCode: 'M',
          },
        });
      });

      it('should return the address', () => {
        expect(result).toStrictEqual(ResolvedCartFixtures.anyAddress);
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { buildCartAddressMessage } from './buildCartAddressMessage.js';

describe(buildCartAddressMessage, () => {
  describe('having no address', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddressMessage(null);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddressMessage(ResolvedCartFixtures.anyAddress);
      });

      it('should return the message', () => {
        expect(result).toStrictEqual({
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
        });
      });
    });
  });

  describe('having only the required fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddressMessage(
          ResolvedCartFixtures.anyAddressWithRequiredFieldsOnly,
        );
      });

      it('should leave the others unset', () => {
        expect(result).toStrictEqual({
          address1: 'Calle Mayor 1',
          address2: undefined,
          city: 'Madrid',
          company: undefined,
          countryCode: 'ES',
          firstName: 'Mina',
          lastName: 'Prieto',
          phone: undefined,
          postalCode: undefined,
          provinceCode: undefined,
        });
      });
    });
  });
});

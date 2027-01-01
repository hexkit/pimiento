import { beforeAll, describe, expect, it } from 'vitest';

import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { buildCartAddress } from './buildCartAddress.js';

describe(buildCartAddress, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddress({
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

      it('should return the address', () => {
        expect(result).toStrictEqual(ResolvedCartFixtures.anyAddress);
      });
    });
  });

  describe('having only the required fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartAddress({
          address1: 'Calle Mayor 1',
          city: 'Madrid',
          countryCode: 'ES',
          firstName: 'Mina',
          lastName: 'Prieto',
        });
      });

      it('should return null for the others', () => {
        expect(result).toStrictEqual(
          ResolvedCartFixtures.anyAddressWithRequiredFieldsOnly,
        );
      });
    });
  });
});

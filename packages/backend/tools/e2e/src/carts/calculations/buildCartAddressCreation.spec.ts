import { beforeAll, describe, expect, it } from 'vitest';

import { buildCartAddressCreation } from './buildCartAddressCreation.js';

describe(buildCartAddressCreation, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildCartAddressCreation('ES', 'M');
    });

    it('should return an address in the province', () => {
      expect(result).toStrictEqual({
        address1: 'Calle Mayor 1',
        city: 'Capital',
        countryCode: 'ES',
        firstName: 'Bob',
        lastName: 'Smith',
        postalCode: '28013',
        provinceCode: 'M',
      });
    });
  });
});

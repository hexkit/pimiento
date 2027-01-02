import { beforeAll, describe, expect, it } from 'vitest';

import { buildPostalCodeAreas } from './buildPostalCodeAreas.js';

describe(buildPostalCodeAreas, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildPostalCodeAreas('ES', '28');
    });

    it('should return an area with the postal codes that start with it', () => {
      expect(result).toStrictEqual([
        {
          city: null,
          countryCode: 'ES',
          effect: 'include',
          postalCode: { type: 'prefix', value: '28' },
          provinceCode: null,
        },
      ]);
    });
  });
});

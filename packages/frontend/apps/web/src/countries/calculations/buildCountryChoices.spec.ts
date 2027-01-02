import { beforeAll, describe, expect, it } from 'vitest';

import { StoreCountryFixtures } from '../fixtures/StoreCountryFixtures.ts';
import { buildCountryChoices } from './buildCountryChoices.ts';

describe(buildCountryChoices, () => {
  describe('having countries that are not in the order of their names', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCountryChoices([
          { ...StoreCountryFixtures.any, countryCode: 'DE' },
          { ...StoreCountryFixtures.any, countryCode: 'ES' },
          { ...StoreCountryFixtures.any, countryCode: 'AD' },
          { ...StoreCountryFixtures.any, countryCode: 'DZ' },
        ]);
      });

      it('should return a choice per country, ordered by name', () => {
        expect(result).toStrictEqual([
          { label: 'Algeria', value: 'DZ' },
          { label: 'Andorra', value: 'AD' },
          { label: 'Germany', value: 'DE' },
          { label: 'Spain', value: 'ES' },
        ]);
      });
    });
  });
});

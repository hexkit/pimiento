import { beforeAll, describe, expect, it } from 'vitest';

import { type StoreCountry } from '@pimiento/backend-http';

import { StoreCountryFixtures } from '../fixtures/StoreCountryFixtures.ts';
import { listOtherCountries } from './listOtherCountries.ts';

describe(listOtherCountries, () => {
  describe.each<[string, StoreCountry[], string, StoreCountry[]]>([
    ['no countries', [], 'PT', []],
    ['only the country', [StoreCountryFixtures.any], 'PT', []],
    [
      'the country and another one',
      StoreCountryFixtures.anyList,
      'PT',
      [StoreCountryFixtures.withCurrencyUsd],
    ],
    [
      'countries without the country',
      StoreCountryFixtures.anyList,
      'ES',
      StoreCountryFixtures.anyList,
    ],
  ])(
    'having %s',
    (
      _: string,
      storeCountriesFixture: StoreCountry[],
      countryCodeFixture: string,
      expectedResult: StoreCountry[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listOtherCountries(
            storeCountriesFixture,
            countryCodeFixture,
          );
        });

        it('should return the others', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

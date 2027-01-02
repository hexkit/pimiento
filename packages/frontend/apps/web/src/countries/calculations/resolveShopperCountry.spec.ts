import { beforeAll, describe, expect, it } from 'vitest';

import { type StoreCountry } from '@pimiento/backend-http';

import { StoreCountryFixtures } from '../fixtures/StoreCountryFixtures.ts';
import { type ShopperCountry } from '../models/ShopperCountry.ts';
import { resolveShopperCountry } from './resolveShopperCountry.ts';

describe(resolveShopperCountry, () => {
  describe.each<[string, StoreCountry[], string | undefined, ShopperCountry]>([
    [
      'a chosen country that the store serves',
      StoreCountryFixtures.anyList,
      'US',
      {
        storeCountry: StoreCountryFixtures.withCurrencyUsd,
        unservedCountryCode: undefined,
      },
    ],
    [
      'a chosen country that a store with several countries does not serve',
      StoreCountryFixtures.anyList,
      'FR',
      { storeCountry: undefined, unservedCountryCode: 'FR' },
    ],
    [
      'a chosen country that a store with one country does not serve',
      [StoreCountryFixtures.any],
      'FR',
      { storeCountry: StoreCountryFixtures.any, unservedCountryCode: 'FR' },
    ],
    [
      'no chosen country, and a store with one country',
      [StoreCountryFixtures.any],
      undefined,
      {
        storeCountry: StoreCountryFixtures.any,
        unservedCountryCode: undefined,
      },
    ],
    [
      'no chosen country, and a store with several countries',
      StoreCountryFixtures.anyList,
      undefined,
      { storeCountry: undefined, unservedCountryCode: undefined },
    ],
    [
      'no chosen country, and a store without countries',
      [],
      undefined,
      { storeCountry: undefined, unservedCountryCode: undefined },
    ],
  ])(
    'having %s',
    (
      _: string,
      storeCountriesFixture: StoreCountry[],
      chosenCountryCodeFixture: string | undefined,
      expectedResult: ShopperCountry,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = resolveShopperCountry(
            storeCountriesFixture,
            chosenCountryCodeFixture,
          );
        });

        it('should return the country of the shopper', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type PriceRegionCreation } from '@pimiento/backend-http';

import { readPriceRegionCreation } from './readPriceRegionCreation.ts';

describe(readPriceRegionCreation, () => {
  describe.each<[string, [string, string][], PriceRegionCreation | undefined]>([
    [
      'no countries',
      [
        ['name', 'Eurozone'],
        ['currencyCode', 'eur'],
      ],
      undefined,
    ],
    [
      'two countries',
      [
        ['name', 'Eurozone'],
        ['currencyCode', 'eur'],
        ['countryCodes', 'ES'],
        ['countryCodes', 'FR'],
      ],
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: false,
      },
    ],
    [
      'prices that include taxes',
      [
        ['name', 'Eurozone'],
        ['currencyCode', 'eur'],
        ['countryCodes', 'ES'],
        ['pricesIncludeTax', 'true'],
      ],
      {
        countryCodes: ['ES'],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: true,
      },
    ],
  ])(
    'having form data with %s',
    (
      _: string,
      fieldsFixture: [string, string][],
      expected: PriceRegionCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const formData: FormData = new FormData();

          for (const [name, value] of fieldsFixture) {
            formData.append(name, value);
          }

          result = readPriceRegionCreation(formData);
        });

        it('should return the expected price region creation', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

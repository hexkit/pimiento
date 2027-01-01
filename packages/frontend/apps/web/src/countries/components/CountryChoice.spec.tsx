import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/chooseCountry.ts'), () => ({
  chooseCountry: vitest.fn(),
}));

import { type StoreCountry } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { chooseCountry } from '../actions/chooseCountry.ts';
import { resolveShopperCountry } from '../calculations/resolveShopperCountry.ts';
import { StoreCountryFixtures } from '../fixtures/StoreCountryFixtures.ts';
import { CountryChoice } from './CountryChoice.tsx';

function renderCountryChoice(
  storeCountries: StoreCountry[],
  chosenCountryCode: string | undefined,
): void {
  render(
    <CountryChoice
      shopperCountry={resolveShopperCountry(storeCountries, chosenCountryCode)}
      storeCountries={storeCountries}
    />,
  );
}

function listOptions(label: string): string[] {
  return [...screen.getByLabelText<HTMLSelectElement>(label).options].map(
    (option: HTMLOptionElement): string => option.text,
  );
}

describe(CountryChoice, () => {
  describe('having a store without countries', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderCountryChoice([], undefined);
      });

      afterAll(() => {
        cleanup();
      });

      it('should say that the store does not deliver anywhere yet', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'This store does not deliver anywhere yet.',
        );
      });
    });
  });

  describe('having a store with one country', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderCountryChoice([StoreCountryFixtures.any], undefined);
      });

      afterAll(() => {
        cleanup();
      });

      it('should name the country without asking for one', () => {
        expect(
          screen.getByText('This store delivers only to Portugal.'),
        ).toBeDefined();
        expect(screen.queryByRole('combobox')).toBeNull();
      });
    });
  });

  describe('having no chosen country, and a store with several', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderCountryChoice(StoreCountryFixtures.anyList, undefined);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for the country', () => {
        expect(
          listOptions('Choose your country to see the price'),
        ).toStrictEqual([
          'Choose a country',
          'Portugal',
          'United States of America',
        ]);
      });
    });

    describe('when a country is chosen', () => {
      beforeAll(async () => {
        renderCountryChoice(StoreCountryFixtures.anyList, undefined);

        await userEvent.selectOptions(screen.getByRole('combobox'), 'PT');
        await userEvent.click(
          screen.getByRole('button', { name: 'Use this country' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call chooseCountry()', () => {
        const formData: FormData | undefined = (
          chooseCountry as Mock<typeof chooseCountry>
        ).mock.calls[0]?.[0];

        expect(formData?.get('countryCode')).toBe('PT');
      });
    });
  });

  describe('having a chosen country that the store serves', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderCountryChoice(StoreCountryFixtures.anyList, 'US');
      });

      afterAll(() => {
        cleanup();
      });

      it('should show it chosen, without an empty choice', () => {
        expect(
          screen.getByLabelText<HTMLSelectElement>('Deliver to').value,
        ).toBe('US');
        expect(listOptions('Deliver to')).toStrictEqual([
          'Portugal',
          'United States of America',
        ]);
      });
    });
  });

  describe.each<[string, StoreCountry[], string, string[]]>([
    [
      'several countries',
      StoreCountryFixtures.anyList,
      'Choose your country to see the price',
      ['Choose a country', 'Portugal', 'United States of America'],
    ],
    ['one country', [StoreCountryFixtures.any], 'Deliver to', ['Portugal']],
  ])(
    'having a chosen country that the store does not serve, and a store with %s',
    (
      _: string,
      storeCountriesFixture: StoreCountry[],
      expectedLabel: string,
      expectedOptions: string[],
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          renderCountryChoice(storeCountriesFixture, 'FR');
        });

        afterAll(() => {
          cleanup();
        });

        it('should say so and offer the countries of the store', () => {
          expect(screen.getByRole('status').textContent).toBe(
            'This store does not deliver to France. Choose a country it delivers to.',
          );
          expect(listOptions(expectedLabel)).toStrictEqual(expectedOptions);
        });
      });
    },
  );
});

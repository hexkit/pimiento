import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { PriceRegionCountryField } from './PriceRegionCountryField.tsx';

function readCountryCodes(container: HTMLElement): string[] {
  return [
    ...container.querySelectorAll<HTMLInputElement>(
      'input[name="countryCodes"]',
    ),
  ].map((input: HTMLInputElement): string => input.value);
}

describe(PriceRegionCountryField, () => {
  describe('having a country code', () => {
    describe('when called', () => {
      let container: HTMLElement;

      beforeAll(() => {
        ({ container } = render(
          <PriceRegionCountryField countryCodes={['ES']} />,
        ));
      });

      afterAll(() => {
        cleanup();
      });

      it('should choose the country', () => {
        expect(readCountryCodes(container)).toStrictEqual(['ES']);
      });
    });

    describe('when called, and another country is chosen', () => {
      let container: HTMLElement;

      beforeAll(async () => {
        ({ container } = render(
          <PriceRegionCountryField countryCodes={['ES']} />,
        ));

        await userEvent.type(
          screen.getByRole('combobox', { name: 'Countries' }),
          'France{Enter}',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should choose both countries', () => {
        expect(readCountryCodes(container)).toStrictEqual(['ES', 'FR']);
      });
    });
  });
});

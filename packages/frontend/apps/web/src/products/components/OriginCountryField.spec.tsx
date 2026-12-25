import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { OriginCountryField } from './OriginCountryField.tsx';

const CLEAR_BUTTON_NAME: string = 'Clear origin country';

function readOriginCountry(): FormDataEntryValue | null {
  return new FormData(screen.getByRole<HTMLFormElement>('form')).get(
    'originCountry',
  );
}

function renderField(countryCode: string | null): void {
  render(
    <form aria-label="Attributes">
      <OriginCountryField countryCode={countryCode} />
    </form>,
  );
}

describe(OriginCountryField, () => {
  describe('having no country', () => {
    describe('when a country is chosen', () => {
      beforeAll(async () => {
        renderField(null);

        await userEvent.type(screen.getByLabelText('Origin country'), 'Portu');
        await userEvent.click(screen.getByRole('option', { name: /Portugal/ }));
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit its code', () => {
        expect(readOriginCountry()).toBe('PT');
      });
    });
  });

  describe('having a country', () => {
    describe('when it is cleared', () => {
      beforeAll(async () => {
        renderField('ES');

        await userEvent.click(
          screen.getByRole('button', { name: CLEAR_BUTTON_NAME }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit no country', () => {
        expect(readOriginCountry()).toBeNull();
        expect(
          screen.queryByRole('button', { name: CLEAR_BUTTON_NAME }),
        ).toBeNull();
      });
    });
  });
});

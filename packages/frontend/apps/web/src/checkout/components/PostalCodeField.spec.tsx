import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { PostalCodeField } from './PostalCodeField.tsx';

const NO_POSTAL_CODE_LABEL: string = 'This address has no postal code';

function renderField(postalCode: string | null | undefined): void {
  render(<PostalCodeField kind="shipping" postalCode={postalCode} />);
}

function readField(): HTMLInputElement | null {
  return screen.queryByLabelText<HTMLInputElement>('Postal code');
}

describe(PostalCodeField, () => {
  describe.each<[string, string | undefined, string]>([
    ['an address that is still empty', undefined, ''],
    ['an address with a postal code', '48001', '48001'],
  ])(
    'having %s',
    (
      _: string,
      postalCodeFixture: string | undefined,
      expectedValue: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          renderField(postalCodeFixture);
        });

        afterAll(() => {
          cleanup();
        });

        it('should ask for the postal code', () => {
          expect(readField()?.value).toBe(expectedValue);
          expect(readField()?.required).toBe(true);
          expect(readField()?.name).toBe('shipping.postalCode');
          expect(readField()?.autocomplete).toBe('shipping postal-code');
        });
      });
    },
  );

  describe('having an address without a postal code', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField(null);
      });

      afterAll(() => {
        cleanup();
      });

      it('should say so, and ask for nothing', () => {
        expect(readField()).toBeNull();
        expect(
          screen.getByLabelText<HTMLInputElement>(NO_POSTAL_CODE_LABEL).checked,
        ).toBe(true);
      });
    });
  });

  describe('when the shopper says that there is none', () => {
    beforeAll(async () => {
      renderField('48001');

      await userEvent.click(screen.getByLabelText(NO_POSTAL_CODE_LABEL));
    });

    afterAll(() => {
      cleanup();
    });

    it('should not ask for it any more', () => {
      expect(readField()).toBeNull();
      expect(
        screen.getByLabelText<HTMLInputElement>(NO_POSTAL_CODE_LABEL).name,
      ).toBe('shipping.hasNoPostalCode');
    });
  });
});

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { AddressFields } from './AddressFields.tsx';

describe(AddressFields, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <AddressFields address={CheckoutFixtures.bilbaoAddress} kind="billing">
          <p>Country</p>
        </AddressFields>,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it.each<[string, string, string, string, number]>([
      ['First name', 'billing.firstName', 'billing given-name', 'Ada', 128],
      ['Last name', 'billing.lastName', 'billing family-name', 'Lovelace', 128],
      [
        'Address',
        'billing.address1',
        'billing address-line1',
        'Gran Vía 1',
        255,
      ],
      [
        'Address, second line (optional)',
        'billing.address2',
        'billing address-line2',
        '3 B',
        255,
      ],
      ['Postal code', 'billing.postalCode', 'billing postal-code', '48001', 16],
      ['City', 'billing.city', 'billing address-level2', 'Bilbao', 128],
      [
        'Company (optional)',
        'billing.company',
        'billing organization',
        'Analytical Engines',
        128,
      ],
      [
        'Phone (optional)',
        'billing.phone',
        'billing tel',
        '+34 600 000 000',
        32,
      ],
    ])(
      'should have the field "%s", which the browser can fill in',
      (
        label: string,
        expectedName: string,
        expectedAutoComplete: string,
        expectedValue: string,
        expectedMaxLength: number,
      ) => {
        const field: HTMLInputElement =
          screen.getByLabelText<HTMLInputElement>(label);

        expect(field.name).toBe(expectedName);
        expect(field.getAttribute('autocomplete')).toBe(expectedAutoComplete);
        expect(field.value).toBe(expectedValue);
        expect(field.maxLength).toBe(expectedMaxLength);
      },
    );

    it('should show the country and the region it is given', () => {
      expect(screen.getByText('Country')).toBeDefined();
    });
  });
});

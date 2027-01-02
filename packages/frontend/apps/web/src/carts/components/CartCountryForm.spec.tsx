import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/changeCartCountry.ts'), () => ({
  changeCartCountry: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { changeCartCountry } from '../actions/changeCartCountry.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartChangeFailureCode } from '../models/CartChangeFailureCode.ts';
import { CartCountryForm } from './CartCountryForm.tsx';

const ADDRESS_LABEL: string =
  'Remove the shipping address of this cart, because it is in the old country';

async function changeToUnitedStates(
  hasShippingAddress: boolean,
  isConfirmed: boolean,
  failureCode: CartChangeFailureCode | undefined,
): Promise<void> {
  (changeCartCountry as Mock<typeof changeCartCountry>).mockResolvedValueOnce({
    failureCode,
  });

  render(
    <CartCountryForm
      cartId={CartFixtures.any.id}
      countries={[StoreCountryFixtures.withCurrencyUsd]}
      hasShippingAddress={hasShippingAddress}
    />,
  );

  await userEvent.selectOptions(screen.getByLabelText('New country'), 'US');

  if (isConfirmed) {
    await userEvent.click(screen.getByLabelText(ADDRESS_LABEL));
  }

  await userEvent.click(
    screen.getByRole('button', { name: 'Change the country' }),
  );
}

function readSentFields(): unknown {
  return Object.fromEntries(
    (changeCartCountry as Mock<typeof changeCartCountry>).mock.calls[0]?.[1] ??
      [],
  );
}

describe(CartCountryForm, () => {
  describe('having a cart without a shipping address', () => {
    describe('when submitted', () => {
      beforeAll(async () => {
        await changeToUnitedStates(false, false, undefined);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should ask for no confirmation', () => {
        expect(screen.queryByLabelText(ADDRESS_LABEL)).toBeNull();
      });

      it('should send the country', () => {
        expect(readSentFields()).toStrictEqual({
          cartId: CartFixtures.any.id,
          countryCode: 'US',
          hasShippingAddress: 'false',
        });
      });
    });
  });

  describe('having a cart with a shipping address', () => {
    describe('when submitted with the confirmation', () => {
      beforeAll(async () => {
        await changeToUnitedStates(true, true, undefined);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should send the country and the confirmation', () => {
        expect(readSentFields()).toStrictEqual({
          cartId: CartFixtures.any.id,
          countryCode: 'US',
          hasShippingAddress: 'true',
          isAddressRemovalConfirmed: 'true',
        });
      });

      it('should show no failure', () => {
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });

    describe('when submitted without the confirmation', () => {
      beforeAll(async () => {
        await changeToUnitedStates(
          true,
          false,
          'address-removal-not-confirmed',
        );
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should ask for it', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'Confirm that the shipping address will be removed.',
        );
      });
    });
  });
});

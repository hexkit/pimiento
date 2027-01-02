import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type CartAddress } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { AddressesSummary } from './AddressesSummary.tsx';

describe(AddressesSummary, () => {
  describe.each<[string, CartAddress | null, RegExp]>([
    ['one address', null, /^The same as the shipping address$/],
    ['two addresses', CheckoutFixtures.parisAddress, /Rue de Rivoli 1/],
  ])(
    'having %s',
    (
      _: string,
      billingAddressFixture: CartAddress | null,
      expectedBillingText: RegExp,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <AddressesSummary
              billingAddress={billingAddressFixture}
              shippingAddress={CheckoutFixtures.bilbaoAddress}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should show where the cart goes and who pays it', () => {
          expect(screen.getByText(/Gran Vía 1/)).toBeDefined();
          expect(screen.getByText(expectedBillingText)).toBeDefined();
        });
      });
    },
  );
});

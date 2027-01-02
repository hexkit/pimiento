import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { ShippingMethodList } from './ShippingMethodList.tsx';

describe(ShippingMethodList, () => {
  describe('having an amount that is known, and one that is not', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ShippingMethodList
            shippingMethods={[
              CheckoutFixtures.standardShippingMethod,
              { ...CheckoutFixtures.unusedShippingMethod, amount: null },
            ]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should show each with its amount, if there is one', () => {
        expect(
          screen
            .getAllByRole('listitem')
            .map(({ textContent }: HTMLElement): string => textContent.trim()),
        ).toStrictEqual(['Standard €4.99', 'Van']);
      });
    });
  });
});

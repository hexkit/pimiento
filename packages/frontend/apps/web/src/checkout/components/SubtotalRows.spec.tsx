import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Cart } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { SubtotalRows } from './SubtotalRows.tsx';

describe(SubtotalRows, () => {
  describe.each<[string, Cart, string[]]>([
    ['no delivery yet', CartFixtures.any, ['Sum of the items']],
    [
      'a delivery',
      CheckoutFixtures.cartWithDelivery,
      ['Sum of the items', 'Delivery'],
    ],
  ])('having %s', (_: string, cartFixture: Cart, expected: string[]) => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <dl>
            <SubtotalRows cart={cartFixture} />
          </dl>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should show the subtotals that it has', () => {
        expect(
          screen
            .getAllByRole('term')
            .map((term: HTMLElement): string | null => term.textContent),
        ).toStrictEqual(expected);
      });
    });
  });
});

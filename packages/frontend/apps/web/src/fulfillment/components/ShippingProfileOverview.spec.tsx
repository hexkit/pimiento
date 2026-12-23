import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ShippingProfileRenameForm.tsx'), () => ({
  ShippingProfileRenameForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { ShippingProfileOverview } from './ShippingProfileOverview.tsx';
import { ShippingProfileRenameForm } from './ShippingProfileRenameForm.tsx';

describe(ShippingProfileOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <ShippingProfileOverview
          shippingProfile={ShippingProfileFixtures.any}
        />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should link back to the shipping profiles of the store', () => {
      expect(
        screen
          .getByRole('link', { name: 'Shipping profiles' })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${ShippingProfileFixtures.any.storeId}/shipping-profiles`,
      );
    });

    it('should show the shipping profile name as the heading', () => {
      expect(screen.getByRole('heading').textContent).toBe(
        ShippingProfileFixtures.any.name,
      );
    });

    it('should pass the shipping profile to the rename form', () => {
      expect(
        (ShippingProfileRenameForm as Mock).mock.calls[0]?.[0],
      ).toStrictEqual({ shippingProfile: ShippingProfileFixtures.any });
    });
  });
});

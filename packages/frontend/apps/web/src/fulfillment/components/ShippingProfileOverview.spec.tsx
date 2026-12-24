import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ShippingOptionCreationPanel.tsx'), () => ({
  ShippingOptionCreationPanel: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ShippingOptionList.tsx'), () => ({
  ShippingOptionList: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ShippingProfileRenameForm.tsx'), () => ({
  ShippingProfileRenameForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { ShippingOptionCreationPanel } from './ShippingOptionCreationPanel.tsx';
import { ShippingOptionList } from './ShippingOptionList.tsx';
import { ShippingProfileOverview } from './ShippingProfileOverview.tsx';
import { ShippingProfileRenameForm } from './ShippingProfileRenameForm.tsx';

describe(ShippingProfileOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <ShippingProfileOverview
          currencies={[CurrencyFixtures.any]}
          serviceZoneChoices={[ShippingOptionFixtures.anyServiceZoneChoice]}
          shippingOptionPage={ShippingOptionFixtures.anyPage}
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

    it('should show the shipping profile name as the first heading', () => {
      expect(
        screen
          .getAllByRole('heading')
          .map((heading: HTMLElement): string | null => heading.textContent),
      ).toStrictEqual([
        ShippingProfileFixtures.any.name,
        'Shipping options',
        'New shipping option',
      ]);
    });

    it('should pass the shipping profile to the rename form', () => {
      expect(
        (ShippingProfileRenameForm as Mock).mock.calls[0]?.[0],
      ).toStrictEqual({ shippingProfile: ShippingProfileFixtures.any });
    });

    it('should pass the shipping options to the list', () => {
      expect((ShippingOptionList as Mock).mock.calls[0]?.[0]).toStrictEqual({
        currencies: [CurrencyFixtures.any],
        serviceZoneChoices: [ShippingOptionFixtures.anyServiceZoneChoice],
        shippingOptionPage: ShippingOptionFixtures.anyPage,
        shippingProfile: ShippingProfileFixtures.any,
      });
    });

    it('should pass the choices to the creation panel', () => {
      expect(
        (ShippingOptionCreationPanel as Mock).mock.calls[0]?.[0],
      ).toStrictEqual({
        currencies: [CurrencyFixtures.any],
        serviceZoneChoices: [ShippingOptionFixtures.anyServiceZoneChoice],
        shippingProfile: ShippingProfileFixtures.any,
      });
    });
  });
});

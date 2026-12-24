import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ShippingOptionForm.tsx'), () => ({
  ShippingOptionForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { type Currency } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { ShippingOptionCreationPanel } from './ShippingOptionCreationPanel.tsx';
import { ShippingOptionForm } from './ShippingOptionForm.tsx';

function renderPanel(
  currencies: readonly Currency[],
  serviceZoneChoices: readonly ServiceZoneChoice[],
): void {
  render(
    <ShippingOptionCreationPanel
      currencies={currencies}
      serviceZoneChoices={serviceZoneChoices}
      shippingProfile={ShippingProfileFixtures.any}
    />,
  );
}

describe(ShippingOptionCreationPanel, () => {
  describe.each<
    [
      string,
      readonly Currency[],
      readonly ServiceZoneChoice[],
      string,
      string[],
    ]
  >([
    [
      'no currencies',
      [],
      [ShippingOptionFixtures.anyServiceZoneChoice],
      'A shipping option needs a price, and there are no currencies yet. An admin can add one in Currencies.',
      ['/admin/currencies'],
    ],
    [
      'no service zones',
      [CurrencyFixtures.any],
      [],
      'A shipping option delivers to a service zone. Add one to a fulfillment set first.',
      [`/admin/stores/${ShippingProfileFixtures.any.storeId}/fulfillment-sets`],
    ],
  ])(
    'having %s',
    (
      _: string,
      currenciesFixture: readonly Currency[],
      serviceZoneChoicesFixture: readonly ServiceZoneChoice[],
      expectedText: string,
      expectedHrefs: string[],
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          renderPanel(currenciesFixture, serviceZoneChoicesFixture);
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should say what is missing', () => {
          expect(screen.getByRole('status').textContent).toBe(expectedText);
          expect(
            screen
              .queryAllByRole('link')
              .map((link: HTMLElement): string | null =>
                link.getAttribute('href'),
              ),
          ).toStrictEqual(expectedHrefs);
        });

        it('should not render the form', () => {
          expect(ShippingOptionForm).not.toHaveBeenCalled();
        });
      });
    },
  );

  describe('having currencies and service zones', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderPanel(
          [CurrencyFixtures.any],
          [ShippingOptionFixtures.anyServiceZoneChoice],
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the form', () => {
        expect((ShippingOptionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          currencies: [CurrencyFixtures.any],
          serviceZoneChoices: [ShippingOptionFixtures.anyServiceZoneChoice],
          shippingProfile: ShippingProfileFixtures.any,
        });
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/deleteShippingOption.ts'), () => ({
  deleteShippingOption: vitest.fn(),
}));
vitest.mock(import('./FulfillmentDeletionButton.tsx'), () => ({
  FulfillmentDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ShippingOptionForm.tsx'), () => ({
  ShippingOptionForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { type Currency, type ShippingOptionPage } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { deleteShippingOption } from '../actions/deleteShippingOption.ts';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { ShippingOptionForm } from './ShippingOptionForm.tsx';
import { ShippingOptionList } from './ShippingOptionList.tsx';

function renderList(
  shippingOptionPage: ShippingOptionPage,
  serviceZoneChoices: readonly ServiceZoneChoice[],
  currencies: readonly Currency[],
): void {
  render(
    <ShippingOptionList
      currencies={currencies}
      serviceZoneChoices={serviceZoneChoices}
      shippingOptionPage={shippingOptionPage}
      shippingProfile={ShippingProfileFixtures.any}
    />,
  );
}

describe(ShippingOptionList, () => {
  describe.each<[string, number, string]>([
    [
      'a first page without shipping options',
      1,
      'This shipping profile has no shipping options yet.',
    ],
    [
      'a later page without shipping options',
      2,
      'There are no more shipping options.',
    ],
  ])('having %s', (_: string, pageFixture: number, expected: string) => {
    describe('when called', () => {
      beforeAll(() => {
        renderList({ items: [], page: pageFixture, pageSize: 20 }, [], []);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so', () => {
        expect(screen.getByText(expected)).toBeDefined();
      });
    });
  });

  describe('having a full page with a shipping option', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderList(
          { ...ShippingOptionFixtures.anyPage, pageSize: 1 },
          [ShippingOptionFixtures.anyServiceZoneChoice],
          [CurrencyFixtures.any],
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the service zone and the prices', () => {
        expect(
          screen.getByText(
            `${ShippingOptionFixtures.anyServiceZoneChoice.fulfillmentSetName} · ${ShippingOptionFixtures.anyServiceZoneChoice.name}`,
          ),
        ).toBeDefined();
        expect(
          screen.getByRole('list', {
            name: `Prices of ${ShippingOptionFixtures.any.name}`,
          }).textContent,
        ).toBe('10.50 USD');
      });

      it('should render a deletion button', () => {
        expect(
          (FulfillmentDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteShippingOption,
          fields: {
            shippingOptionId: ShippingOptionFixtures.any.id,
            shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
            storeId: ShippingOptionFixtures.any.storeId,
          },
          itemName: ShippingOptionFixtures.any.name,
          prompt: `Delete “${ShippingOptionFixtures.any.name}” with its prices?`,
        });
      });

      it('should render an edit form', () => {
        expect((ShippingOptionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          currencies: [CurrencyFixtures.any],
          serviceZoneChoices: [ShippingOptionFixtures.anyServiceZoneChoice],
          shippingOption: ShippingOptionFixtures.any,
          shippingProfile: ShippingProfileFixtures.any,
        });
      });

      it('should render a page navigation', () => {
        expect(
          screen.getByRole('navigation', { name: 'Shipping option pages' }),
        ).toBeDefined();
      });
    });
  });

  describe('having no currencies and an unknown service zone', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderList(ShippingOptionFixtures.anyPage, [], []);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the service zone id', () => {
        expect(
          screen.getByText(ShippingOptionFixtures.any.serviceZoneId),
        ).toBeDefined();
      });

      it('should render an edit form without currencies', () => {
        expect((ShippingOptionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          currencies: [],
          serviceZoneChoices: [],
          shippingOption: ShippingOptionFixtures.any,
          shippingProfile: ShippingProfileFixtures.any,
        });
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ShippingProfileCreationForm.tsx'), () => ({
  ShippingProfileCreationForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteShippingProfile.ts'), () => ({
  deleteShippingProfile: vitest.fn(),
}));
vitest.mock(import('./FulfillmentDeletionButton.tsx'), () => ({
  FulfillmentDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ShippingProfileNameSearch.tsx'), () => ({
  ShippingProfileNameSearch: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { deleteShippingProfile } from '../actions/deleteShippingProfile.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { ShippingProfileCreationForm } from './ShippingProfileCreationForm.tsx';
import { ShippingProfileDirectory } from './ShippingProfileDirectory.tsx';
import { ShippingProfileNameSearch } from './ShippingProfileNameSearch.tsx';

const SHIPPING_PROFILES_PATH: string = `/admin/stores/${StoreFixtures.any.id}/shipping-profiles`;

describe(ShippingProfileDirectory, () => {
  describe('having a first page without shipping profiles', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ShippingProfileDirectory
            shippingProfilePage={{ items: [], page: 1, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first shipping profile', () => {
        expect(
          screen.getByText(
            'This store has no shipping profiles yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should render no page navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });

      it('should pass the store id to the search and the creation form', () => {
        expect(
          (ShippingProfileNameSearch as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ storeId: StoreFixtures.any.id });
        expect(
          (ShippingProfileCreationForm as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ storeId: StoreFixtures.any.id });
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ShippingProfileDirectory
            shippingProfilePage={{
              items: [ShippingProfileFixtures.any],
              page: 2,
              pageSize: 1,
            }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link each shipping profile to its page', () => {
        expect(
          screen
            .getByRole('link', {
              name: new RegExp(ShippingProfileFixtures.any.name),
            })
            .getAttribute('href'),
        ).toBe(`${SHIPPING_PROFILES_PATH}/${ShippingProfileFixtures.any.id}`);
      });

      it('should give each shipping profile a deletion button', () => {
        expect(
          (FulfillmentDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteShippingProfile,
          fields: {
            shippingProfileId: ShippingProfileFixtures.any.id,
            storeId: ShippingProfileFixtures.any.storeId,
          },
          itemName: ShippingProfileFixtures.any.name,
          prompt: `Delete “${ShippingProfileFixtures.any.name}” with its shipping options?`,
        });
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${SHIPPING_PROFILES_PATH}?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${SHIPPING_PROFILES_PATH}?page=3`);
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ShippingProfileDirectory
            shippingProfilePage={{ items: [], page: 3, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more shipping profiles', () => {
        expect(
          screen.getByText('There are no more shipping profiles.'),
        ).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});

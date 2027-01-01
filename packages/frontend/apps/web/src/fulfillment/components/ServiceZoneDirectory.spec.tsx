import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./FulfillmentSetStockLocationForm.tsx'), () => ({
  FulfillmentSetStockLocationForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ServiceZoneCreationForm.tsx'), () => ({
  ServiceZoneCreationForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteServiceZone.ts'), () => ({
  deleteServiceZone: vitest.fn(),
}));
vitest.mock(import('./FulfillmentDeletionButton.tsx'), () => ({
  FulfillmentDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../../common/components/Breadcrumbs.tsx'), () => ({
  Breadcrumbs: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { deleteServiceZone } from '../actions/deleteServiceZone.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { FulfillmentSetStockLocationForm } from './FulfillmentSetStockLocationForm.tsx';
import { ServiceZoneCreationForm } from './ServiceZoneCreationForm.tsx';
import { ServiceZoneDirectory } from './ServiceZoneDirectory.tsx';

const FULFILLMENT_SETS_PATH: string = `/admin/stores/${FulfillmentSetFixtures.any.storeId}/fulfillment-sets`;
const FULFILLMENT_SET_PATH: string = `${FULFILLMENT_SETS_PATH}/${FulfillmentSetFixtures.any.id}`;

describe(ServiceZoneDirectory, () => {
  describe('having a first page without service zones', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ServiceZoneDirectory
            fulfillmentSet={FulfillmentSetFixtures.any}
            serviceZonePage={{ items: [], page: 1, pageSize: 20 }}
            stockLocations={[StockLocationFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the fulfillment set name as the heading', () => {
        expect(
          screen.getByRole('heading', {
            name: FulfillmentSetFixtures.any.name,
          }),
        ).toBeDefined();
      });

      it('should render breadcrumbs back to the fulfillment sets', () => {
        expect((Breadcrumbs as Mock).mock.calls[0]?.[0]).toStrictEqual({
          breadcrumbs: [
            { href: FULFILLMENT_SETS_PATH, label: 'Fulfillment sets' },
            { href: undefined, label: FulfillmentSetFixtures.any.name },
          ],
        });
      });

      it('should invite to create the first service zone', () => {
        expect(
          screen.getByText(
            'This fulfillment set has no service zones yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should render no page navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });

      it('should pass the fulfillment set and the stock locations to the stock location form', () => {
        expect(
          (FulfillmentSetStockLocationForm as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          fulfillmentSet: FulfillmentSetFixtures.any,
          stockLocations: [StockLocationFixtures.any],
        });
      });

      it('should pass the store id and the fulfillment set id to the creation form', () => {
        expect(
          (ServiceZoneCreationForm as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          fulfillmentSetId: FulfillmentSetFixtures.any.id,
          storeId: FulfillmentSetFixtures.any.storeId,
        });
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ServiceZoneDirectory
            fulfillmentSet={FulfillmentSetFixtures.any}
            serviceZonePage={{
              items: [ServiceZoneFixtures.any],
              page: 2,
              pageSize: 1,
            }}
            stockLocations={[StockLocationFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link each service zone to its page', () => {
        expect(
          screen
            .getByRole('link', {
              name: new RegExp(ServiceZoneFixtures.any.name),
            })
            .getAttribute('href'),
        ).toBe(
          `${FULFILLMENT_SET_PATH}/service-zones/${ServiceZoneFixtures.any.id}`,
        );
      });

      it('should give each service zone a deletion button', () => {
        expect(
          (FulfillmentDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteServiceZone,
          fields: {
            fulfillmentSetId: FulfillmentSetFixtures.any.id,
            serviceZoneId: ServiceZoneFixtures.any.id,
            storeId: FulfillmentSetFixtures.any.storeId,
          },
          itemName: ServiceZoneFixtures.any.name,
          prompt: `Delete “${ServiceZoneFixtures.any.name}” with its areas and shipping options?`,
        });
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${FULFILLMENT_SET_PATH}?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${FULFILLMENT_SET_PATH}?page=3`);
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ServiceZoneDirectory
            fulfillmentSet={FulfillmentSetFixtures.any}
            serviceZonePage={{ items: [], page: 3, pageSize: 20 }}
            stockLocations={[StockLocationFixtures.any]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more service zones', () => {
        expect(
          screen.getByText('There are no more service zones.'),
        ).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});

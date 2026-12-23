import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./GeoZoneAdditionForm.tsx'), () => ({
  GeoZoneAdditionForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteGeoZone.ts'), () => ({
  deleteGeoZone: vitest.fn(),
}));
vitest.mock(import('./FulfillmentDeletionButton.tsx'), () => ({
  FulfillmentDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./FulfillmentBreadcrumbs.tsx'), () => ({
  FulfillmentBreadcrumbs: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { deleteGeoZone } from '../actions/deleteGeoZone.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { FulfillmentBreadcrumbs } from './FulfillmentBreadcrumbs.tsx';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { GeoZoneAdditionForm } from './GeoZoneAdditionForm.tsx';
import { GeoZoneDirectory } from './GeoZoneDirectory.tsx';

const FULFILLMENT_SETS_PATH: string = `/admin/stores/${FulfillmentSetFixtures.any.storeId}/fulfillment-sets`;
const FULFILLMENT_SET_PATH: string = `${FULFILLMENT_SETS_PATH}/${FulfillmentSetFixtures.any.id}`;
const SERVICE_ZONE_PATH: string = `${FULFILLMENT_SET_PATH}/service-zones/${ServiceZoneFixtures.any.id}`;

describe(GeoZoneDirectory, () => {
  describe('having a first page without geo zones', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <GeoZoneDirectory
            fulfillmentSet={FulfillmentSetFixtures.any}
            geoZonePage={{ items: [], page: 1, pageSize: 20 }}
            serviceZone={ServiceZoneFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the service zone name as the heading', () => {
        expect(
          screen.getByRole('heading', { name: ServiceZoneFixtures.any.name }),
        ).toBeDefined();
      });

      it('should render breadcrumbs back to the fulfillment set', () => {
        expect(
          (FulfillmentBreadcrumbs as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          breadcrumbs: [
            { href: FULFILLMENT_SETS_PATH, label: 'Fulfillment sets' },
            {
              href: FULFILLMENT_SET_PATH,
              label: FulfillmentSetFixtures.any.name,
            },
            { href: undefined, label: ServiceZoneFixtures.any.name },
          ],
        });
      });

      it('should invite to add the first areas', () => {
        expect(
          screen.getByText(
            'This service zone covers no areas yet. Add the first ones.',
          ),
        ).toBeDefined();
      });

      it('should render no page navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });

      it('should pass the service zone path to the addition form', () => {
        expect((GeoZoneAdditionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          serviceZonePath: ServiceZoneFixtures.anyPath,
        });
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <GeoZoneDirectory
            fulfillmentSet={FulfillmentSetFixtures.any}
            geoZonePage={{
              items: [GeoZoneFixtures.withTypeZip],
              page: 2,
              pageSize: 1,
            }}
            serviceZone={ServiceZoneFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should describe each geo zone with its kind, label and place', () => {
        expect(screen.getByText('Postal code')).toBeDefined();
        expect(screen.getByText('28013')).toBeDefined();
        expect(screen.getByText('Madrid, Madrid, Spain')).toBeDefined();
      });

      it('should give each geo zone a deletion button', () => {
        expect(
          (FulfillmentDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteGeoZone,
          fields: {
            ...ServiceZoneFixtures.anyPath,
            geoZoneId: GeoZoneFixtures.withTypeZip.id,
          },
          itemName: '28013',
          prompt: 'Stop covering “28013” in this service zone?',
        });
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${SERVICE_ZONE_PATH}?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${SERVICE_ZONE_PATH}?page=3`);
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <GeoZoneDirectory
            fulfillmentSet={FulfillmentSetFixtures.any}
            geoZonePage={{ items: [], page: 3, pageSize: 20 }}
            serviceZone={ServiceZoneFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more areas', () => {
        expect(screen.getByText('There are no more areas.')).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});

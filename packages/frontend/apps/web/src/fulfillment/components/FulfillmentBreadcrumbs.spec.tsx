import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { type Breadcrumb } from '../models/Breadcrumb.ts';
import { FulfillmentBreadcrumbs } from './FulfillmentBreadcrumbs.tsx';

const FULFILLMENT_SETS_HREF: string = '/admin/stores/store-id/fulfillment-sets';

describe(FulfillmentBreadcrumbs, () => {
  describe('having a linked breadcrumb and a current one', () => {
    let breadcrumbsFixture: Breadcrumb[];

    beforeAll(() => {
      breadcrumbsFixture = [
        { href: FULFILLMENT_SETS_HREF, label: 'Fulfillment sets' },
        { href: undefined, label: FulfillmentSetFixtures.any.name },
      ];
    });

    describe('when called', () => {
      beforeAll(() => {
        render(<FulfillmentBreadcrumbs breadcrumbs={breadcrumbsFixture} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a breadcrumb navigation', () => {
        expect(
          screen.getByRole('navigation', { name: 'Breadcrumb' }),
        ).toBeDefined();
        expect(
          screen
            .getAllByRole('listitem')
            .map((item: HTMLElement): string | null => item.textContent),
        ).toStrictEqual(['Fulfillment sets', FulfillmentSetFixtures.any.name]);
      });

      it('should link the breadcrumb with an href', () => {
        expect(
          screen
            .getByRole('link', { name: 'Fulfillment sets' })
            .getAttribute('href'),
        ).toBe(FULFILLMENT_SETS_HREF);
      });

      it('should mark the breadcrumb without an href as the current page', () => {
        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(
          screen
            .getByText(FulfillmentSetFixtures.any.name)
            .getAttribute('aria-current'),
        ).toBe('page');
      });
    });
  });
});

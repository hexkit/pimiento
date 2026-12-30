import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { ActiveFilters } from './ActiveFilters.tsx';

describe(ActiveFilters, () => {
  describe('having no filters', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ActiveFilters
            criteria={SearchFixtures.anyCriteria}
            storeName={undefined}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render nothing', () => {
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });

  describe.each<[string, string | undefined, string]>([
    ['the name of the store', 'Pimiento Market', 'Pimiento Market'],
    ['no name of the store', undefined, 'One store'],
  ])(
    'having every filter and %s',
    (
      _: string,
      storeNameFixture: string | undefined,
      expectedStoreLabel: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ActiveFilters
              criteria={SearchFixtures.withEveryFilterCriteria}
              storeName={storeNameFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should render a link that removes the store', () => {
          expect(
            screen
              .getByRole('link', {
                name: `Remove filter: ${expectedStoreLabel}`,
              })
              .getAttribute('href'),
          ).toBe(
            '/search?q=linen+shirt&sort=price-desc&currency=usd&min=10.50&max=20',
          );
        });

        it('should render a link that removes the price range', () => {
          expect(
            screen
              .getByRole('link', { name: 'Remove filter: 10.50 to 20 USD' })
              .getAttribute('href'),
          ).toBe(
            `/search?q=linen+shirt&store=${StoreFixtures.any.id}&sort=price-desc&currency=usd`,
          );
        });
      });
    },
  );
});

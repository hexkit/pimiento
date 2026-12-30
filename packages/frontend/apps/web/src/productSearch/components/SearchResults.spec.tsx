import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type ProductSearchResultPage } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { SearchResults } from './SearchResults.tsx';

describe(SearchResults, () => {
  describe.each<[string, Partial<ProductSearchResultPage>, string]>([
    ['an empty first page', { items: [] }, 'No products found'],
    [
      'an empty second page',
      { items: [], page: 2 },
      'There are no more products',
    ],
    [
      'an empty page before the last one',
      { hasNextPage: true, items: [] },
      'These products are no longer sold',
    ],
  ])(
    'having %s',
    (
      _: string,
      pageFixture: Partial<ProductSearchResultPage>,
      expected: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <SearchResults
              criteria={SearchFixtures.anyCriteria}
              resultPage={{ ...SearchFixtures.anyPage, ...pageFixture }}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should say so and link to every product', () => {
          expect(screen.getByRole('status').textContent).toContain(expected);
          expect(
            screen
              .getByRole('link', { name: 'See all products' })
              .getAttribute('href'),
          ).toBe('/search');
        });
      });
    },
  );

  describe.each<[string, Partial<ProductSearchResultPage>, string | undefined]>(
    [
      ['the last page', {}, undefined],
      [
        'a page before the last one',
        { hasNextPage: true },
        '/search?q=shirt&page=2',
      ],
    ],
  )(
    'having %s',
    (
      _: string,
      pageFixture: Partial<ProductSearchResultPage>,
      expectedNextHref: string | undefined,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <SearchResults
              criteria={{ ...SearchFixtures.anyCriteria, text: 'shirt' }}
              resultPage={{ ...SearchFixtures.anyPage, ...pageFixture }}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should render a card per product', () => {
          expect(screen.getAllByRole('article')).toHaveLength(1);
        });

        it('should link to the next page only when there is one', () => {
          expect(
            screen.queryByRole('link', { name: 'Next' })?.getAttribute('href'),
          ).toBe(expectedNextHref);
        });
      });
    },
  );
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./SearchFilters.tsx'), () => ({
  SearchFilters: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { SearchFilters } from './SearchFilters.tsx';
import { SearchOverview } from './SearchOverview.tsx';

describe(SearchOverview, () => {
  describe.each<[string, string, string]>([
    ['no text', '', 'All products'],
    ['a text', 'shirt', 'Results for “shirt”'],
  ])(
    'having %s and a page',
    (_: string, textFixture: string, expectedHeading: string) => {
      describe('when called', () => {
        let criteriaFixture: SearchCriteria;

        beforeAll(() => {
          criteriaFixture = {
            ...SearchFixtures.anyCriteria,
            text: textFixture,
          };

          render(
            <SearchOverview
              criteria={criteriaFixture}
              result={{ isSuccess: true, value: SearchFixtures.anyPage }}
            />,
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should render the heading', () => {
          expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
            expectedHeading,
          );
        });

        it('should render the products', () => {
          expect(screen.getAllByRole('article')).toHaveLength(1);
        });

        it('should offer the currencies of the products', () => {
          expect((SearchFilters as Mock).mock.calls[0]?.[0]).toStrictEqual({
            criteria: criteriaFixture,
            currencyChoices: [
              { label: 'EUR', value: 'eur' },
              { label: 'USD', value: 'usd' },
            ],
          });
        });
      });
    },
  );

  describe('having a failure', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <SearchOverview
            criteria={SearchFixtures.anyCriteria}
            result={HttpApiResultFixtures.anyFailure}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the failure', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'Something went wrong on our side. Please try again in a moment.',
        );
      });
    });
  });
});

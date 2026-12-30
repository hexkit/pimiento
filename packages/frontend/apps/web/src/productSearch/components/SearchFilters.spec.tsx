import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  useRouter: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { type UserEvent, userEvent } from '@testing-library/user-event';
import { useRouter } from 'next/navigation';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { SearchFilters } from './SearchFilters.tsx';

const CURRENCY_CHOICES_FIXTURE: SelectChoice[] = [
  { label: 'EUR', value: 'eur' },
  { label: 'USD', value: 'usd' },
];

function renderFilters(criteria: SearchCriteria): Mock {
  const pushMock: Mock = vitest.fn();

  (useRouter as Mock).mockReturnValue({ push: pushMock });
  render(
    <SearchFilters
      criteria={criteria}
      currencyChoices={CURRENCY_CHOICES_FIXTURE}
    />,
  );

  return pushMock;
}

describe(SearchFilters, () => {
  describe.each<[string, string, string]>([
    ['no text', '', 'Newest'],
    ['a text', 'shirt', 'Most relevant'],
  ])('having %s', (_: string, textFixture: string, expected: string) => {
    describe('when called', () => {
      beforeAll(() => {
        renderFilters({ ...SearchFixtures.anyCriteria, text: textFixture });
      });

      afterAll(() => {
        cleanup();
        vitest.resetAllMocks();
      });

      it('should name the default order', () => {
        expect(screen.getByRole('option', { name: expected })).toBeDefined();
      });
    });
  });

  describe.each<[string, number, string]>([
    ['once', 1, 'true'],
    ['twice', 2, 'false'],
  ])(
    'when "Refine" is clicked %s',
    (_: string, clicks: number, expectedExpanded: string) => {
      beforeAll(async () => {
        const user: UserEvent = userEvent.setup();

        renderFilters(SearchFixtures.anyCriteria);

        for (let click: number = 0; click < clicks; click++) {
          await user.click(screen.getByRole('button', { name: 'Refine' }));
        }
      });

      afterAll(() => {
        cleanup();
        vitest.resetAllMocks();
      });

      it('should show or hide the filters', () => {
        expect(
          screen
            .getByRole('button', { name: 'Refine' })
            .getAttribute('aria-expanded'),
        ).toBe(expectedExpanded);
      });
    },
  );

  describe('having a text and a store', () => {
    let criteriaFixture: SearchCriteria;

    beforeAll(() => {
      criteriaFixture = {
        ...SearchFixtures.anyCriteria,
        storeId: StoreFixtures.any.id,
        text: 'shirt',
      };
    });

    describe('when prices are typed and "Show products" is clicked', () => {
      let pushMock: Mock;

      beforeAll(async () => {
        const user: UserEvent = userEvent.setup();

        pushMock = renderFilters(criteriaFixture);

        await user.type(screen.getByLabelText('Min price'), '10.50');
        await user.type(screen.getByLabelText('Max price'), '20');
        await user.click(screen.getByRole('button', { name: 'Show products' }));
      });

      afterAll(() => {
        cleanup();
        vitest.resetAllMocks();
      });

      it('should go to the results, keeping the text and the store', () => {
        expect(pushMock).toHaveBeenCalledExactlyOnceWith(
          `/search?q=shirt&store=${StoreFixtures.any.id}&min=10.50&max=20`,
        );
      });
    });

    describe('when an order is chosen', () => {
      let pushMock: Mock;

      beforeAll(async () => {
        const user: UserEvent = userEvent.setup();

        pushMock = renderFilters(criteriaFixture);

        await user.selectOptions(
          screen.getByLabelText('Sort by'),
          'Price: low to high',
        );
      });

      afterAll(() => {
        cleanup();
        vitest.resetAllMocks();
      });

      it('should go to the results in that order at once', () => {
        expect(pushMock).toHaveBeenCalledExactlyOnceWith(
          `/search?q=shirt&store=${StoreFixtures.any.id}&sort=price-asc`,
        );
      });
    });
  });
});

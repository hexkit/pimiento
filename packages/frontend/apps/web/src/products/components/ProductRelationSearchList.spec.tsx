import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import {
  type ProductRelation,
  type ProductRelationPage,
} from '../models/ProductRelation.ts';
import { ProductRelationSearchList } from './ProductRelationSearchList.tsx';

type SearchMock = Mock<
  (
    text: string | undefined,
    page: number,
  ) => Promise<HttpApiResult<ProductRelationPage>>
>;

const searchMock: SearchMock = vitest.fn();

function arrangePage(page: ProductRelationPage): void {
  searchMock.mockResolvedValueOnce({ isSuccess: true, value: page });
}

function renderSearch(): void {
  render(
    <ProductRelationSearchList
      kind="category"
      renderAction={({ label }: ProductRelation): React.JSX.Element => (
        <button type="button">{`Pick ${label}`}</button>
      )}
      search={searchMock}
    />,
  );
}

describe(ProductRelationSearchList, () => {
  describe('when called, and the store has categories', () => {
    beforeAll(async () => {
      arrangePage({
        items: [
          ProductRelationFixtures.anyCategory,
          ProductRelationFixtures.withParentCategory,
        ],
        page: 1,
        pageSize: 10,
      });

      renderSearch();
      await screen.findByRole('list', { name: 'Matching categories' });
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should list the first page', () => {
      expect(searchMock).toHaveBeenCalledExactlyOnceWith(undefined, 1);
    });

    it('should render the action of each item', () => {
      expect(
        screen
          .getAllByRole('button')
          .map((button: HTMLElement): string | null => button.textContent),
      ).toStrictEqual(['Pick Clothing', 'Pick Clothing / Sweaters']);
    });
  });

  describe('when "Next" is clicked, and then "Previous"', () => {
    beforeAll(async () => {
      arrangePage({
        items: [ProductRelationFixtures.anyCategory],
        page: 1,
        pageSize: 1,
      });
      arrangePage({ items: [], page: 2, pageSize: 1 });
      arrangePage({
        items: [ProductRelationFixtures.anyCategory],
        page: 1,
        pageSize: 1,
      });

      renderSearch();
      await userEvent.click(
        await screen.findByRole('button', { name: 'Next' }),
      );
      await screen.findByText('There are no more categories.');
      await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
      await screen.findByText('Page 1');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should read each page', () => {
      expect(
        searchMock.mock.calls.map((call: unknown[]): unknown => call[1]),
      ).toStrictEqual([1, 2, 1]);
    });
  });

  describe('when a name is typed, and nothing matches', () => {
    beforeAll(async () => {
      arrangePage({ items: [], page: 1, pageSize: 10 });
      arrangePage({ items: [], page: 1, pageSize: 10 });

      renderSearch();
      await screen.findByText('This store has no categories yet.');
      await userEvent.type(
        screen.getByLabelText('Name of the category'),
        'hats',
      );
      await screen.findByText(/hats/);
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should search the first page of the name', () => {
      expect(searchMock).toHaveBeenLastCalledWith('hats', 1);
    });

    it('should say that nothing matches', () => {
      expect(
        screen.getByText(
          'This store has no categories with a name containing “hats”.',
        ),
      ).toBeDefined();
    });
  });

  describe('when a name of two characters is typed, and nothing matches', () => {
    beforeAll(async () => {
      arrangePage({ items: [], page: 1, pageSize: 10 });
      arrangePage({ items: [], page: 1, pageSize: 10 });

      renderSearch();
      await screen.findByText('This store has no categories yet.');
      await userEvent.type(screen.getByLabelText('Name of the category'), 'TV');
      await screen.findByText(/TV/);
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should say that no name is exactly the text', () => {
      expect(
        screen.getByText('This store has no categories named exactly “TV”.'),
      ).toBeDefined();
    });
  });

  describe('when called, and the search resolves a failure', () => {
    beforeAll(async () => {
      searchMock.mockResolvedValueOnce(HttpApiResultFixtures.withCodeForbidden);

      renderSearch();
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Only admins and managers of this store can manage its products.',
      );
    });
  });
});

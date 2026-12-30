import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../common/components/Modal.tsx'), () => ({
  Modal: vitest.fn(
    ({
      children,
      onClose,
    }: {
      children: (close: () => void) => React.ReactNode;
      onClose: () => void;
    }): React.JSX.Element => (
      <div role="dialog">
        {children(onClose)}
        <button onClick={onClose} type="button">
          Close
        </button>
      </div>
    ),
  ),
}));
vitest.mock(import('../actions/searchParentCategoriesByText.ts'), () => ({
  searchParentCategoriesByText: vitest.fn(),
}));

import { type ProductCategory } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { searchParentCategoriesByText } from '../actions/searchParentCategoriesByText.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductCategoryParentField } from './ProductCategoryParentField.tsx';

function renderField(productCategory: ProductCategory | undefined): void {
  render(
    <form aria-label="Category">
      <ProductCategoryParentField
        productCategory={productCategory}
        storeId="store-id"
      />
    </form>,
  );
}

function readParentCategoryId(): FormDataEntryValue | null {
  return new FormData(
    screen.getByRole<HTMLFormElement>('form', { name: 'Category' }),
  ).get('parentCategoryId');
}

function arrangeChoices(): void {
  (
    searchParentCategoriesByText as Mock<typeof searchParentCategoriesByText>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: {
      items: [
        {
          id: 'possible-id',
          isPossibleParent: true,
          label: 'Women / Knitwear',
        },
        {
          id: ProductCategoryFixtures.withParentCategoryIdAny.id,
          isPossibleParent: false,
          label: 'Clothing / Sweaters',
        },
        {
          id: ProductCategoryFixtures.withParentCategoryIdSweaters.id,
          isPossibleParent: false,
          label: 'Clothing / Sweaters / Wool sweaters',
        },
      ],
      page: 1,
      pageSize: 10,
    },
  });
}

describe(ProductCategoryParentField, () => {
  describe('having no category', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField(undefined);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit no parent', () => {
        expect(readParentCategoryId()).toBe('');
        expect(screen.getByText('None, a top category')).toBeDefined();
        expect(
          screen.queryByRole('button', { name: 'Remove parent' }),
        ).toBeNull();
      });

      it('should not search until it is opened', () => {
        expect(searchParentCategoriesByText).not.toHaveBeenCalled();
      });
    });
  });

  describe('having a category with a parent', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField(ProductCategoryFixtures.withParentCategoryIdSweaters);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the current parent and show its path', () => {
        expect(readParentCategoryId()).toBe(
          ProductCategoryFixtures.withParentCategoryIdAny.id,
        );
        expect(screen.getByText('Clothing / Sweaters')).toBeDefined();
      });
    });

    describe('when "Remove parent" is clicked', () => {
      beforeAll(async () => {
        renderField(ProductCategoryFixtures.withParentCategoryIdAny);

        await userEvent.click(
          screen.getByRole('button', { name: 'Remove parent' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit no parent', () => {
        expect(readParentCategoryId()).toBe('');
      });
    });

    describe('when "Change parent" is clicked', () => {
      beforeAll(async () => {
        arrangeChoices();
        renderField(ProductCategoryFixtures.withParentCategoryIdAny);

        await userEvent.click(
          screen.getByRole('button', { name: 'Change parent' }),
        );
        await screen.findByRole('list');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should search the categories of the store', () => {
        expect(searchParentCategoriesByText).toHaveBeenCalledExactlyOnceWith(
          'store-id',
          ProductCategoryFixtures.withParentCategoryIdAny.id,
          undefined,
          1,
        );
      });

      it('should offer neither the category itself nor those below it', () => {
        expect(
          screen
            .getAllByRole('button', { name: /^Choose/u })
            .map((button: HTMLElement): string | null =>
              button.getAttribute('aria-label'),
            ),
        ).toStrictEqual(['Choose Women / Knitwear']);
        expect(screen.getByText('This category')).toBeDefined();
        expect(screen.getByText('Below this category')).toBeDefined();
      });
    });

    describe('when another parent is chosen', () => {
      beforeAll(async () => {
        arrangeChoices();
        renderField(ProductCategoryFixtures.withParentCategoryIdAny);

        await userEvent.click(
          screen.getByRole('button', { name: 'Change parent' }),
        );
        await userEvent.click(
          await screen.findByRole('button', {
            name: 'Choose Women / Knitwear',
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit it, and close the search', () => {
        expect(readParentCategoryId()).toBe('possible-id');
        expect(screen.getByText('Women / Knitwear')).toBeDefined();
        expect(screen.queryByRole('dialog')).toBeNull();
      });
    });

    describe('when the search is closed', () => {
      beforeAll(async () => {
        arrangeChoices();
        renderField(ProductCategoryFixtures.withParentCategoryIdAny);

        await userEvent.click(
          screen.getByRole('button', { name: 'Change parent' }),
        );
        await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should keep the current parent', () => {
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(readParentCategoryId()).toBe(ProductCategoryFixtures.any.id);
      });
    });
  });
});

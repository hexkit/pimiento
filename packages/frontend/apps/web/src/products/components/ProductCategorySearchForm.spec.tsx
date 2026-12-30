import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductCategorySearchForm } from './ProductCategorySearchForm.tsx';

describe(ProductCategorySearchForm, () => {
  describe('having no search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategorySearchForm
            path="/categories"
            searchText={undefined}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should search any text on the page of the categories', () => {
        const input: HTMLInputElement =
          screen.getByLabelText<HTMLInputElement>('Find a category');

        expect(input.name).toBe('search');
        expect(input.value).toBe('');
        expect(input.form?.getAttribute('action')).toBe('/categories');
      });

      it('should not offer to show all', () => {
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('having a search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategorySearchForm path="/categories" searchText="TV" />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should keep the searched text', () => {
        expect(
          screen.getByLabelText<HTMLInputElement>('Find a category').value,
        ).toBe('TV');
      });

      it('should offer to show all', () => {
        expect(
          screen.getByRole('link', { name: 'Show all' }).getAttribute('href'),
        ).toBe('/categories');
      });
    });
  });
});

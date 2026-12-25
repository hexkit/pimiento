import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductTermSearchForm } from './ProductTermSearchForm.tsx';

describe(ProductTermSearchForm, () => {
  describe('having no search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermSearchForm
            kind="tag"
            path="/tags"
            valueLike={undefined}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for at least 3 characters', () => {
        const input: HTMLInputElement =
          screen.getByLabelText<HTMLInputElement>('Find a tag');

        expect(input.name).toBe('valueLike');
        expect(input.value).toBe('');
        expect(input.minLength).toBe(3);
        expect(input.form?.getAttribute('action')).toBe('/tags');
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
          <ProductTermSearchForm kind="type" path="/types" valueLike="gar" />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should keep the searched text', () => {
        expect(
          screen.getByLabelText<HTMLInputElement>('Find a type').value,
        ).toBe('gar');
      });

      it('should offer to show all', () => {
        expect(
          screen.getByRole('link', { name: 'Show all' }).getAttribute('href'),
        ).toBe('/types');
      });
    });
  });
});

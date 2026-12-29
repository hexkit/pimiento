import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { TaxClassSearchForm } from './TaxClassSearchForm.tsx';

describe(TaxClassSearchForm, () => {
  describe('having no search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<TaxClassSearchForm nameLike={undefined} path="/classes" />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for at least 3 characters', () => {
        const input: HTMLInputElement =
          screen.getByLabelText<HTMLInputElement>('Find a tax class');

        expect(input.name).toBe('nameLike');
        expect(input.value).toBe('');
        expect(input.minLength).toBe(3);
        expect(input.form?.getAttribute('action')).toBe('/classes');
      });

      it('should not offer to show all', () => {
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('having a search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<TaxClassSearchForm nameLike="boo" path="/classes" />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should keep the searched text', () => {
        expect(
          screen.getByLabelText<HTMLInputElement>('Find a tax class').value,
        ).toBe('boo');
      });

      it('should offer to show all', () => {
        expect(
          screen.getByRole('link', { name: 'Show all' }).getAttribute('href'),
        ).toBe('/classes');
      });
    });
  });
});

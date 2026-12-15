import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { Logo } from './Logo.tsx';

describe(Logo, () => {
  describe('having isWordmarkHiddenOnPhones true', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<Logo isWordmarkHiddenOnPhones />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should hide the wordmark on small screens', () => {
        expect(screen.getByText('pimiento').className).toContain(
          'hidden sm:inline',
        );
      });
    });
  });

  describe('when called', () => {
    beforeAll(() => {
      render(<Logo />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render a link to the home page', () => {
      expect(
        screen.getByRole('link', { name: 'pimiento' }).getAttribute('href'),
      ).toBe('/');
    });

    it('should show the wordmark on every screen', () => {
      expect(screen.getByText('pimiento').className).not.toContain('hidden');
    });
  });
});

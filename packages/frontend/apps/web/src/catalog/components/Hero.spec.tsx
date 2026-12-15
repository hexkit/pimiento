import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { Hero } from './Hero.tsx';

describe(Hero, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<Hero />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render the page heading and a sign up call to action', () => {
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
        'Groceries with a little spice.',
      );
      expect(
        screen
          .getByRole('link', { name: 'Create your free account' })
          .getAttribute('href'),
      ).toBe('/register');
    });
  });
});

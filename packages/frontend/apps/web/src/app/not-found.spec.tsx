import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import NotFound from './not-found.tsx';

describe(NotFound, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<NotFound />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should link back to the shop', () => {
      expect(
        screen
          .getByRole('link', { name: 'Back to the shop' })
          .getAttribute('href'),
      ).toBe('/');
    });
  });
});

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { SiteFooter } from './SiteFooter.tsx';

describe(SiteFooter, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<SiteFooter />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render a content info landmark', () => {
      expect(screen.getByRole('contentinfo').textContent).toContain(
        'All rights reserved.',
      );
    });
  });
});

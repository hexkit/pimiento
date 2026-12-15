import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../../common/components/SiteHeader.tsx'), () => ({
  SiteHeader: vitest.fn<() => Promise<React.JSX.Element>>(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { SiteHeader } from '../../common/components/SiteHeader.tsx';
import ShopLayout from './layout.tsx';

describe(ShopLayout, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <ShopLayout params={Promise.resolve({})}>
          <p>Page</p>
        </ShopLayout>,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should render SiteHeader', () => {
      expect(SiteHeader).toHaveBeenCalledTimes(1);
    });

    it('should render the page above the footer', () => {
      expect(screen.getByRole('main').textContent).toBe('Page');
      expect(screen.getByRole('contentinfo')).toBeDefined();
    });
  });
});

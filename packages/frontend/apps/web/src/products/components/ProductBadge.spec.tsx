import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductBadge } from './ProductBadge.tsx';

describe(ProductBadge, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<ProductBadge tone="warning">Internal</ProductBadge>);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render its text in the colors of the tone', () => {
      expect(screen.getByText('Internal').className).toContain('bg-amber-100');
    });
  });
});

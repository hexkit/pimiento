import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductEditDisclosure } from './ProductEditDisclosure.tsx';

describe(ProductEditDisclosure, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <ProductEditDisclosure itemName="Winter">
          <p>Form</p>
        </ProductEditDisclosure>,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should render the content closed, under the name of the item', () => {
      expect(screen.getByText('Edit Winter')).toBeDefined();
      expect(
        screen.getByText('Form').closest('details')?.hasAttribute('open'),
      ).toBe(false);
    });
  });
});

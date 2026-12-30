import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../common/components/Modal.tsx'), () => ({
  Modal: vitest.fn(
    ({
      children,
      onClose,
    }: {
      children: (close: () => void) => React.ReactNode;
      onClose: () => void;
    }): React.JSX.Element => (
      <div role="dialog">
        {children(onClose)}
        <button onClick={onClose} type="button">
          Close
        </button>
      </div>
    ),
  ),
}));
vitest.mock(import('./ProductRelationSearch.tsx'), () => ({
  ProductRelationSearch: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { ProductRelationPicker } from './ProductRelationPicker.tsx';
import { ProductRelationSearch } from './ProductRelationSearch.tsx';

function renderPicker(): void {
  render(
    <ProductRelationPicker
      kind="tag"
      productId="product-id"
      relatedIds={['tag-id']}
      storeId="store-id"
    />,
  );
}

describe(ProductRelationPicker, () => {
  describe('when called', () => {
    beforeAll(() => {
      renderPicker();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should not search until it is opened', () => {
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(ProductRelationSearch).not.toHaveBeenCalled();
    });
  });

  describe('when "Add tags" is clicked', () => {
    beforeAll(async () => {
      renderPicker();

      await userEvent.click(screen.getByRole('button', { name: 'Add tags' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should open the search', () => {
      expect(screen.getByRole('dialog')).toBeDefined();
      expect((ProductRelationSearch as Mock).mock.calls[0]?.[0]).toStrictEqual({
        kind: 'tag',
        productId: 'product-id',
        relatedIds: ['tag-id'],
        storeId: 'store-id',
      });
    });
  });

  describe('when it is opened and closed', () => {
    beforeAll(async () => {
      renderPicker();

      await userEvent.click(screen.getByRole('button', { name: 'Add tags' }));
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render no dialog', () => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });
});

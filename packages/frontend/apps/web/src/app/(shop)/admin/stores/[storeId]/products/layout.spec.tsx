import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../../../../products/components/ProductSectionNav.tsx'),
  () => ({
    ProductSectionNav: vitest.fn((): React.JSX.Element => <div />),
  }),
);

import { cleanup, render, screen } from '@testing-library/react';

import { ProductSectionNav } from '../../../../../../products/components/ProductSectionNav.tsx';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import AdminStoreProductsLayout from './layout.tsx';

describe(AdminStoreProductsLayout, () => {
  describe('when called', () => {
    beforeAll(async () => {
      render(
        await AdminStoreProductsLayout({
          children: <p>Section</p>,
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
        }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the navigation of the store and the section', () => {
      expect((ProductSectionNav as Mock).mock.calls[0]?.[0]).toStrictEqual({
        storeId: StoreFixtures.any.id,
      });
      expect(screen.getByText('Section')).toBeDefined();
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./StoreSectionNav.tsx'), () => ({
  StoreSectionNav: vitest.fn((): React.JSX.Element => <nav />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { StoreSectionNav } from './StoreSectionNav.tsx';
import { StoreWorkspace } from './StoreWorkspace.tsx';

describe(StoreWorkspace, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <StoreWorkspace store={StoreFixtures.any}>
          <p>Section</p>
        </StoreWorkspace>,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the store name and a link back to the list', () => {
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
        StoreFixtures.any.name,
      );
      expect(
        screen.getByRole('link', { name: 'All stores' }).getAttribute('href'),
      ).toBe('/admin/stores');
    });

    it('should pass the store id to StoreSectionNav', () => {
      expect((StoreSectionNav as Mock).mock.calls[0]?.[0]).toStrictEqual({
        storeId: StoreFixtures.any.id,
      });
    });

    it('should render the section', () => {
      expect(screen.getByText('Section')).toBeDefined();
    });
  });
});

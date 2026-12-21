import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ManagerCandidateSearch.tsx'), () => ({
  ManagerCandidateSearch: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./StoreDeletionForm.tsx'), () => ({
  StoreDeletionForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./StoreManagerList.tsx'), () => ({
  StoreManagerList: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { ManagerCandidateSearch } from './ManagerCandidateSearch.tsx';
import { StoreAdministrationOverview } from './StoreAdministrationOverview.tsx';
import { StoreDeletionForm } from './StoreDeletionForm.tsx';
import { StoreManagerList } from './StoreManagerList.tsx';

describe(StoreAdministrationOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <StoreAdministrationOverview
          administration={StoreFixtures.anyAdministration}
        />,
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

    it('should pass the managers to StoreManagerList', () => {
      expect((StoreManagerList as Mock).mock.calls[0]?.[0]).toStrictEqual({
        managers: StoreFixtures.anyAdministration.managers,
        storeId: StoreFixtures.any.id,
      });
    });

    it('should pass the manager ids to ManagerCandidateSearch', () => {
      expect((ManagerCandidateSearch as Mock).mock.calls[0]?.[0]).toStrictEqual(
        {
          managerUserIds: [StoreFixtures.anyManagerProfile.userId],
          storeId: StoreFixtures.any.id,
        },
      );
    });

    it('should pass the store to StoreDeletionForm', () => {
      expect((StoreDeletionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
        storeId: StoreFixtures.any.id,
        storeName: StoreFixtures.any.name,
      });
    });
  });
});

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

import { cleanup, render } from '@testing-library/react';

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

  describe('having no managers to show', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StoreAdministrationOverview
            administration={{ managers: undefined, store: StoreFixtures.any }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should not render the manager sections', () => {
        expect(StoreManagerList).not.toHaveBeenCalled();
        expect(ManagerCandidateSearch).not.toHaveBeenCalled();
      });

      it('should pass the store to StoreDeletionForm', () => {
        expect((StoreDeletionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          storeId: StoreFixtures.any.id,
          storeName: StoreFixtures.any.name,
        });
      });
    });
  });
});

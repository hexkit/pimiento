import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../common/components/LiveSearchField.tsx'), () => ({
  LiveSearchField: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('../actions/addStoreManager.ts'), () => ({
  addStoreManager: vitest.fn(),
}));
vitest.mock(import('../actions/searchManagerCandidates.ts'), () => ({
  searchManagerCandidates: vitest.fn(),
}));

import { type User } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { searchManagerCandidates } from '../actions/searchManagerCandidates.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { ManagerCandidateSearch } from './ManagerCandidateSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (user: User) => string;
  renderItem: (user: User) => React.JSX.Element;
  search: unknown;
}

describe(ManagerCandidateSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(
      <ManagerCandidateSearch
        managerUserIds={[UserFixtures.withRolesAdmin.id]}
        storeId={StoreFixtures.any.id}
      />,
    );

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should search with searchManagerCandidates()', () => {
      expect(props.search).toBe(searchManagerCandidates);
    });

    it('should key users by id and describe an empty search', () => {
      expect(props.readItemKey(UserFixtures.any)).toBe(UserFixtures.any.id);
      expect(props.describeNoMatch('nobody')).toBe(
        'No user has an email containing “nobody”.',
      );
    });
  });

  describe('when a user who is not a manager is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(UserFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should offer to add the user', () => {
      expect(
        screen.getByRole('button', {
          name: `Add ${UserFixtures.any.email} as manager`,
        }),
      ).toBeDefined();
    });
  });

  describe('when a user who is a manager is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(UserFixtures.withRolesAdmin));
    });

    afterAll(() => {
      cleanup();
    });

    it('should mark the user as manager', () => {
      expect(screen.getByText('Manager')).toBeDefined();
      expect(screen.queryByRole('button')).toBeNull();
    });
  });
});

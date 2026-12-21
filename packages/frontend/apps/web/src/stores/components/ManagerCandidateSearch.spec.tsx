import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/addStoreManager.ts'), () => ({
  addStoreManager: vitest.fn(),
}));
vitest.mock(import('../actions/searchManagerCandidates.ts'), () => ({
  searchManagerCandidates: vitest.fn(),
}));

import { cleanup, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { searchManagerCandidates } from '../actions/searchManagerCandidates.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { ManagerCandidateSearch } from './ManagerCandidateSearch.tsx';

async function searchFor(text: string): Promise<void> {
  render(
    <ManagerCandidateSearch
      managerUserIds={[UserFixtures.withRolesAdmin.id]}
      storeId={StoreFixtures.any.id}
    />,
  );

  await userEvent.type(screen.getByLabelText('Email'), text);
  await userEvent.click(screen.getByRole('button', { name: 'Find users' }));
}

describe(ManagerCandidateSearch, () => {
  describe('when submitted, and searchManagerCandidates() resolves users', () => {
    beforeAll(async () => {
      (
        searchManagerCandidates as Mock<typeof searchManagerCandidates>
      ).mockResolvedValueOnce({
        emailLike: 'pimiento',
        failureCode: undefined,
        users: [UserFixtures.any, UserFixtures.withRolesAdmin],
      });

      await searchFor('pimiento');
      await screen.findByRole('list', { name: 'Matching users' });
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call searchManagerCandidates() with the text', () => {
      expect(
        (
          searchManagerCandidates as Mock<typeof searchManagerCandidates>
        ).mock.calls[0]?.[1].get('emailLike'),
      ).toBe('pimiento');
    });

    it('should offer to add a user who is not a manager', () => {
      expect(
        screen.getByRole('button', {
          name: `Add ${UserFixtures.any.email} as manager`,
        }),
      ).toBeDefined();
    });

    it('should mark a user who already is a manager', () => {
      const adminItem: HTMLElement = screen
        .getByText(UserFixtures.withRolesAdmin.email)
        .closest('li') as HTMLElement;

      expect(within(adminItem).getByText('Manager')).toBeDefined();
      expect(within(adminItem).queryByRole('button')).toBeNull();
    });
  });

  describe('when submitted, and searchManagerCandidates() resolves no users', () => {
    beforeAll(async () => {
      (
        searchManagerCandidates as Mock<typeof searchManagerCandidates>
      ).mockResolvedValueOnce({
        emailLike: 'nobody',
        failureCode: undefined,
        users: [],
      });

      await searchFor('nobody');
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should say no user matches', () => {
      expect(screen.getByRole('status').textContent).toBe(
        'No user has an email containing “nobody”.',
      );
    });
  });

  describe('when submitted, and searchManagerCandidates() resolves a failure', () => {
    beforeAll(async () => {
      (
        searchManagerCandidates as Mock<typeof searchManagerCandidates>
      ).mockResolvedValueOnce({
        emailLike: 'abc',
        failureCode: 'invalid-request',
        users: undefined,
      });

      await searchFor('abc');
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Type at least 3 characters of the email.',
      );
    });
  });
});

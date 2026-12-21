import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/removeStoreManager.ts'), () => ({
  removeStoreManager: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { StoreManagerList } from './StoreManagerList.tsx';

describe(StoreManagerList, () => {
  describe('having no managers', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StoreManagerList managers={[]} storeId={StoreFixtures.any.id} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should say the store has no managers', () => {
        expect(
          screen.getByText(
            'This store has no managers yet. Find a user by email to add one.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe('having a manager with an email and a deleted one', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StoreManagerList
            managers={[
              StoreFixtures.anyManagerProfile,
              {
                ...StoreFixtures.withManagerProfileEmailUndefined,
                userId: 'deleted-user-id',
              },
            ]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer to remove the manager by email', () => {
        expect(
          screen.getByRole('button', {
            name: `Remove ${String(StoreFixtures.anyManagerProfile.email)} as manager`,
          }),
        ).toBeDefined();
      });

      it('should show the deleted manager by user id', () => {
        expect(screen.getByText('Deleted user')).toBeDefined();
        expect(
          screen.getByRole('button', {
            name: 'Remove deleted-user-id as manager',
          }),
        ).toBeDefined();
      });
    });
  });
});

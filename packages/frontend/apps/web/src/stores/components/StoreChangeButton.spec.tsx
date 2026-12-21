import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import { StoreChangeButton } from './StoreChangeButton.tsx';

describe(StoreChangeButton, () => {
  describe('when submitted, and the action resolves a failure', () => {
    let actionMock: Mock<
      (
        previousState: StoreChangeState,
        formData: FormData,
      ) => Promise<StoreChangeState>
    >;

    beforeAll(async () => {
      actionMock = vitest.fn();
      actionMock.mockResolvedValueOnce({ failureCode: 'user-not-found' });

      render(
        <StoreChangeButton
          accessibleLabel="Add shopper as manager"
          action={actionMock}
          label="Add"
          pendingLabel="Adding…"
          storeId={StoreFixtures.any.id}
          userId={UserFixtures.any.id}
        />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: 'Add shopper as manager' }),
      );
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
    });

    it('should call the action with the store id and the user id', () => {
      const formData: FormData | undefined = actionMock.mock.calls[0]?.[1];

      expect(formData?.get('storeId')).toBe(StoreFixtures.any.id);
      expect(formData?.get('userId')).toBe(UserFixtures.any.id);
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'That user no longer exists.',
      );
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/signOut.ts'), () => ({ signOut: vitest.fn() }));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { signOut } from '../actions/signOut.ts';
import { SignOutButton } from './SignOutButton.tsx';

describe(SignOutButton, () => {
  describe('when submitted, and signOut() resolves a failure', () => {
    beforeAll(async () => {
      (signOut as Mock<typeof signOut>).mockResolvedValueOnce({
        failureCode: 'service-unavailable',
      });

      render(<SignOutButton />);

      await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call signOut()', () => {
      expect(signOut).toHaveBeenCalledTimes(1);
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We are having trouble right now. Please try again in a few minutes.',
      );
    });
  });
});

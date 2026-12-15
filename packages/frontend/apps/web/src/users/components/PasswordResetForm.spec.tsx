import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../api/userSelfServiceApi.ts'), () => ({
  requestPasswordReset: vitest.fn(),
  resetPassword: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { resetPassword } from '../api/userSelfServiceApi.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { PasswordResetForm } from './PasswordResetForm.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';
const PASSWORD_FIXTURE: string = 'new-pepper-password';

async function fillPasswordResetForm(confirmation: string): Promise<void> {
  await userEvent.type(screen.getByLabelText('New password'), PASSWORD_FIXTURE);
  await userEvent.type(
    screen.getByLabelText('Repeat the password'),
    confirmation,
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Save new password' }),
  );
}

describe(PasswordResetForm, () => {
  describe('when submitted with different passwords', () => {
    beforeAll(async () => {
      render(
        <PasswordResetForm
          httpApiUrl={HTTP_API_URL_FIXTURE}
          token={UserFixtures.anySelfServiceToken}
        />,
      );

      await fillPasswordResetForm('another-password');
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should not call resetPassword()', () => {
      expect(resetPassword).not.toHaveBeenCalled();
    });

    it('should render the mismatch', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'The two passwords do not match.',
      );
    });
  });

  describe('when submitted, and resetPassword() resolves a success', () => {
    beforeAll(async () => {
      (resetPassword as Mock<typeof resetPassword>).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      render(
        <PasswordResetForm
          httpApiUrl={HTTP_API_URL_FIXTURE}
          token={UserFixtures.anySelfServiceToken}
        />,
      );

      await fillPasswordResetForm(PASSWORD_FIXTURE);
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call resetPassword()', () => {
      expect(resetPassword).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        { password: PASSWORD_FIXTURE, token: UserFixtures.anySelfServiceToken },
      );
    });

    it('should link to the sign in page', () => {
      expect(
        screen
          .getByRole('link', { name: 'Sign in with your new password' })
          .getAttribute('href'),
      ).toBe('/login');
    });
  });

  describe('when submitted, and resetPassword() resolves an "invalid-password-reset-token" failure', () => {
    beforeAll(async () => {
      (resetPassword as Mock<typeof resetPassword>).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeInvalidPasswordResetToken,
      );

      render(
        <PasswordResetForm
          httpApiUrl={HTTP_API_URL_FIXTURE}
          token={UserFixtures.anySelfServiceToken}
        />,
      );

      await fillPasswordResetForm(PASSWORD_FIXTURE);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should offer to request a new link', () => {
      expect(
        screen.getByRole('button', { name: 'Email me a reset link' }),
      ).toBeDefined();
      expect(screen.queryByLabelText('New password')).toBeNull();
    });
  });

  describe('when submitted, and resetPassword() resolves another failure', () => {
    beforeAll(async () => {
      (resetPassword as Mock<typeof resetPassword>).mockResolvedValueOnce({
        code: 'invalid-user',
        isSuccess: false,
      });

      render(
        <PasswordResetForm
          httpApiUrl={HTTP_API_URL_FIXTURE}
          token={UserFixtures.anySelfServiceToken}
        />,
      );

      await fillPasswordResetForm(PASSWORD_FIXTURE);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure next to the form', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Use a valid email address and a password of 8 to 128 characters.',
      );
      expect(screen.getByLabelText('New password')).toBeDefined();
    });
  });
});

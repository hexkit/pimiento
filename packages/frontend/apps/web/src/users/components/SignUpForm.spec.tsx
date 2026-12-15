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
  requestEmailVerification: vitest.fn(),
  signUpWithPassword: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { signUpWithPassword } from '../api/userSelfServiceApi.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { SignUpForm } from './SignUpForm.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

async function fillSignUpForm(confirmation: string): Promise<void> {
  await userEvent.type(
    screen.getByLabelText('Email'),
    UserFixtures.anyPasswordCredentials.email,
  );
  await userEvent.type(
    screen.getByLabelText('Password'),
    UserFixtures.anyPasswordCredentials.password,
  );
  await userEvent.type(
    screen.getByLabelText('Repeat the password'),
    confirmation,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
}

describe(SignUpForm, () => {
  describe('when submitted with different passwords', () => {
    beforeAll(async () => {
      render(<SignUpForm httpApiUrl={HTTP_API_URL_FIXTURE} />);

      await fillSignUpForm('another-password');
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should not call signUpWithPassword()', () => {
      expect(signUpWithPassword).not.toHaveBeenCalled();
    });

    it('should render the mismatch and keep the email', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'The two passwords do not match.',
      );
      expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe(
        UserFixtures.anyPasswordCredentials.email,
      );
    });
  });

  describe('when submitted, and signUpWithPassword() resolves a user', () => {
    beforeAll(async () => {
      (
        signUpWithPassword as Mock<typeof signUpWithPassword>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: UserFixtures.withEmailVerifiedFalse,
      });

      render(<SignUpForm httpApiUrl={HTTP_API_URL_FIXTURE} />);

      await fillSignUpForm(UserFixtures.anyPasswordCredentials.password);
      await screen.findByText('Check your inbox');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call signUpWithPassword()', () => {
      expect(signUpWithPassword).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        UserFixtures.anyPasswordCredentials,
      );
    });

    it('should offer to resend the confirmation link', () => {
      expect(
        screen.getByRole('button', {
          name: 'Send me a new confirmation link',
        }),
      ).toBeDefined();
    });
  });

  describe('when submitted, and signUpWithPassword() resolves a failure', () => {
    beforeAll(async () => {
      (
        signUpWithPassword as Mock<typeof signUpWithPassword>
      ).mockResolvedValueOnce({ code: 'email-already-used', isSuccess: false });

      render(<SignUpForm httpApiUrl={HTTP_API_URL_FIXTURE} />);

      await fillSignUpForm(UserFixtures.anyPasswordCredentials.password);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'An account with that email already exists.',
      );
    });
  });
});

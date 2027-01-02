import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/signIn.ts'), () => ({ signIn: vitest.fn() }));
vitest.mock(import('../api/userSelfServiceApi.ts'), () => ({
  requestEmailVerification: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { signIn } from '../actions/signIn.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { type SignInState } from '../models/SignInState.ts';
import { SignInForm } from './SignInForm.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

async function submitSignInForm(): Promise<void> {
  await userEvent.type(
    screen.getByLabelText('Email'),
    UserFixtures.anyPasswordCredentials.email,
  );
  await userEvent.type(
    screen.getByLabelText('Password'),
    UserFixtures.anyPasswordCredentials.password,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  await screen.findByRole('alert');
}

describe(SignInForm, () => {
  describe('when submitted, and signIn() resolves an "authentication-failed" failure', () => {
    beforeAll(async () => {
      (signIn as Mock<typeof signIn>).mockResolvedValueOnce({
        email: UserFixtures.anyPasswordCredentials.email,
        failureCode: 'authentication-failed',
      });

      render(<SignInForm httpApiUrl={HTTP_API_URL_FIXTURE} />);

      await submitSignInForm();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call signIn() with the form data', () => {
      const [previousState, formData]: [SignInState, FormData] = (
        signIn as Mock<typeof signIn>
      ).mock.calls[0] as [SignInState, FormData];

      expect(previousState).toStrictEqual({
        email: '',
        failureCode: undefined,
      });
      expect(Object.fromEntries(formData)).toStrictEqual(
        UserFixtures.anyPasswordCredentials,
      );
    });

    it('should render the failure and keep the email', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'That email and password do not match.',
      );
      expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe(
        UserFixtures.anyPasswordCredentials.email,
      );
    });

    it('should not offer a new confirmation link', () => {
      expect(
        screen.queryByRole('button', {
          name: 'Send me a new confirmation link',
        }),
      ).toBeNull();
    });
  });

  describe('when submitted with a path to return to', () => {
    beforeAll(async () => {
      (signIn as Mock<typeof signIn>).mockResolvedValueOnce({
        email: UserFixtures.anyPasswordCredentials.email,
        failureCode: 'authentication-failed',
      });

      render(
        <SignInForm httpApiUrl={HTTP_API_URL_FIXTURE} returnPath="/cart" />,
      );

      await submitSignInForm();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call signIn() with the path', () => {
      expect(
        (signIn as Mock<typeof signIn>).mock.calls[0]?.[1].get('next'),
      ).toBe('/cart');
    });
  });

  describe('when submitted, and signIn() resolves an "email-not-verified" failure', () => {
    beforeAll(async () => {
      (signIn as Mock<typeof signIn>).mockResolvedValueOnce({
        email: UserFixtures.anyPasswordCredentials.email,
        failureCode: 'email-not-verified',
      });

      render(<SignInForm httpApiUrl={HTTP_API_URL_FIXTURE} />);

      await submitSignInForm();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should offer a new confirmation link', () => {
      expect(
        screen.getByRole('button', {
          name: 'Send me a new confirmation link',
        }),
      ).toBeDefined();
    });
  });
});

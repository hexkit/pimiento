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
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { requestPasswordReset } from '../api/userSelfServiceApi.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { PasswordResetRequest } from './PasswordResetRequest.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

describe(PasswordResetRequest, () => {
  describe('having an email', () => {
    describe('when submitted, and requestPasswordReset() resolves a success', () => {
      beforeAll(async () => {
        (
          requestPasswordReset as Mock<typeof requestPasswordReset>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        render(
          <PasswordResetRequest
            email={UserFixtures.any.email}
            httpApiUrl={HTTP_API_URL_FIXTURE}
          />,
        );

        await userEvent.click(screen.getByRole('button'));
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should not render an email field', () => {
        expect(screen.queryByLabelText('Email')).toBeNull();
      });

      it('should call requestPasswordReset() with the given email', () => {
        expect(requestPasswordReset).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          { email: UserFixtures.any.email },
        );
      });

      it('should render that the link was sent', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `We sent a password reset link to ${UserFixtures.any.email}. It works for 1 hour.`,
        );
      });
    });
  });

  describe('having no email', () => {
    describe('when submitted, and requestPasswordReset() resolves a success', () => {
      beforeAll(async () => {
        (
          requestPasswordReset as Mock<typeof requestPasswordReset>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        render(<PasswordResetRequest httpApiUrl={HTTP_API_URL_FIXTURE} />);

        await userEvent.type(
          screen.getByLabelText('Email'),
          UserFixtures.any.email,
        );
        await userEvent.click(screen.getByRole('button'));
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render a confirmation that does not reveal the account', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `If an account uses ${UserFixtures.any.email}, a password reset link is on its way. It works for 1 hour.`,
        );
      });
    });

    describe('when submitted, and requestPasswordReset() resolves a failure', () => {
      beforeAll(async () => {
        (
          requestPasswordReset as Mock<typeof requestPasswordReset>
        ).mockResolvedValueOnce({ code: 'unreachable', isSuccess: false });

        render(<PasswordResetRequest httpApiUrl={HTTP_API_URL_FIXTURE} />);

        await userEvent.type(
          screen.getByLabelText('Email'),
          UserFixtures.any.email,
        );
        await userEvent.click(screen.getByRole('button'));
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the failure and keep the email', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'We could not reach Pimiento. Check your connection and try again.',
        );
        expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe(
          UserFixtures.any.email,
        );
      });
    });
  });
});

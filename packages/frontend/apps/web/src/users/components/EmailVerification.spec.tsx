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
  verifyEmail: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { verifyEmail } from '../api/userSelfServiceApi.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { EmailVerification } from './EmailVerification.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

function renderInStrictMode(): void {
  render(
    <StrictMode>
      <EmailVerification
        httpApiUrl={HTTP_API_URL_FIXTURE}
        token={UserFixtures.anySelfServiceToken}
      />
    </StrictMode>,
  );
}

describe(EmailVerification, () => {
  describe('when called', () => {
    beforeAll(() => {
      (verifyEmail as Mock<typeof verifyEmail>).mockReturnValueOnce(
        new Promise<HttpApiResult<undefined>>(() => undefined),
      );

      renderInStrictMode();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call verifyEmail() once, even when effects run twice', () => {
      expect(verifyEmail).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        {
          token: UserFixtures.anySelfServiceToken,
        },
      );
    });

    it('should render a pending status', () => {
      expect(screen.getByRole('status').textContent).toBe(
        'Confirming your email…',
      );
    });
  });

  describe('when called, and verifyEmail() resolves a success', () => {
    beforeAll(async () => {
      (verifyEmail as Mock<typeof verifyEmail>).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      renderInStrictMode();

      await screen.findByText('Your email is confirmed. Welcome to Pimiento!');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should link to the sign in page', () => {
      expect(
        screen.getByRole('link', { name: 'Sign in' }).getAttribute('href'),
      ).toBe('/login');
    });
  });

  describe('when called, and verifyEmail() resolves an "invalid-verification-token" failure', () => {
    beforeAll(async () => {
      (verifyEmail as Mock<typeof verifyEmail>).mockResolvedValueOnce(
        HttpApiResultFixtures.withCodeInvalidVerificationToken,
      );

      renderInStrictMode();

      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should offer to request a new link', () => {
      expect(
        screen.getByRole('button', {
          name: 'Send me a new confirmation link',
        }),
      ).toBeDefined();
    });
  });

  describe('when called, and verifyEmail() resolves another failure', () => {
    beforeAll(async () => {
      (verifyEmail as Mock<typeof verifyEmail>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      renderInStrictMode();

      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure without a request form', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Something went wrong on our side. Please try again in a moment.',
      );
      expect(screen.queryByRole('button')).toBeNull();
    });
  });
});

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
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { requestEmailVerification } from '../api/userSelfServiceApi.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { VerificationEmailRequest } from './VerificationEmailRequest.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

describe(VerificationEmailRequest, () => {
  describe('having an email', () => {
    describe('when submitted, and requestEmailVerification() resolves a success', () => {
      beforeAll(async () => {
        (
          requestEmailVerification as Mock<typeof requestEmailVerification>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        render(
          <VerificationEmailRequest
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

      it('should call requestEmailVerification() with the given email', () => {
        expect(requestEmailVerification).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          { email: UserFixtures.any.email },
        );
      });

      it('should render a confirmation', () => {
        expect(screen.getByRole('status').textContent).toContain(
          UserFixtures.any.email,
        );
      });
    });
  });

  describe('having no email', () => {
    describe('when submitted, and requestEmailVerification() resolves a failure', () => {
      beforeAll(async () => {
        (
          requestEmailVerification as Mock<typeof requestEmailVerification>
        ).mockResolvedValueOnce({
          code: 'too-many-attempts',
          isSuccess: false,
        });

        render(<VerificationEmailRequest httpApiUrl={HTTP_API_URL_FIXTURE} />);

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

      it('should call requestEmailVerification() with the typed email', () => {
        expect(requestEmailVerification).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          { email: UserFixtures.any.email },
        );
      });

      it('should render the failure', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'Too many attempts. Please wait a few minutes and try again.',
        );
      });
    });
  });
});

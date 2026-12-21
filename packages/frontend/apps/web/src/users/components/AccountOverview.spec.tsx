import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/signOut.ts'), () => ({ signOut: vitest.fn() }));
vitest.mock(import('../api/userSelfServiceApi.ts'), () => ({
  requestPasswordReset: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { AccountOverview } from './AccountOverview.tsx';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';

describe(AccountOverview, () => {
  describe('having a user with a confirmed email and a password', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <AccountOverview
            httpApiUrl={HTTP_API_URL_FIXTURE}
            user={UserFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the email as confirmed', () => {
        expect(screen.getAllByText(UserFixtures.any.email)).toHaveLength(2);
        expect(screen.getByText('Email confirmed')).toBeDefined();
      });

      it('should offer a password reset and sign out', () => {
        expect(
          screen.getByText(
            'Want a new password? We will email you a link to choose one.',
          ),
        ).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'Email me a reset link' }),
        ).toBeDefined();
        expect(screen.getByRole('button', { name: 'Sign out' })).toBeDefined();
      });

      it('should not link to the administration', () => {
        expect(
          screen.queryByRole('link', { name: 'Administration' }),
        ).toBeNull();
      });
    });
  });

  describe('having an admin user', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <AccountOverview
            httpApiUrl={HTTP_API_URL_FIXTURE}
            user={UserFixtures.withRolesAdmin}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should link to the administration', () => {
        expect(
          screen
            .getByRole('link', { name: 'Administration' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('having a user without a confirmed email nor a password', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <AccountOverview
            httpApiUrl={HTTP_API_URL_FIXTURE}
            user={{
              ...UserFixtures.withPasswordSetFalse,
              emailVerified: false,
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the email as not confirmed', () => {
        expect(screen.getByText('Email not confirmed')).toBeDefined();
      });

      it('should explain how to add a password', () => {
        expect(
          screen.getByText(
            'You sign in with a linked account. We can email you a link to add a password too.',
          ),
        ).toBeDefined();
      });
    });
  });
});

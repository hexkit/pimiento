import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/sessionCookie.ts'), () => ({
  readSessionCookie: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { readSessionCookie } from '../../sessions/server/sessionCookie.ts';
import { SiteHeader } from './SiteHeader.tsx';

describe(SiteHeader, () => {
  describe('when called, and readSessionCookie() returns undefined', () => {
    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(undefined);

      render(await SiteHeader());
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render sign in and sign up links', () => {
      expect(
        screen.getByRole('link', { name: 'Sign in' }).getAttribute('href'),
      ).toBe('/login');
      expect(
        screen
          .getByRole('link', { name: 'Create account' })
          .getAttribute('href'),
      ).toBe('/register');
    });
  });

  describe('when called, and readSessionCookie() returns a session id', () => {
    beforeAll(async () => {
      (
        readSessionCookie as Mock<typeof readSessionCookie>
      ).mockResolvedValueOnce(SessionFixtures.anySessionId);

      render(await SiteHeader());
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render an account link', () => {
      expect(
        screen.getByRole('link', { name: 'My account' }).getAttribute('href'),
      ).toBe('/account');
      expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull();
    });
  });
});

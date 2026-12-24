import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  notFound: vitest.fn((): never => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  }),
  redirect: vitest.fn((): never => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vitest.mock(import('./getCurrentUser.ts'), () => ({
  getCurrentUser: vitest.fn(),
}));

import { notFound, redirect } from 'next/navigation';

import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { getCurrentUser } from './getCurrentUser.ts';
import { requireAdminUser } from './requireAdminUser.ts';

describe(requireAdminUser, () => {
  describe('when called, and getCurrentUser() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        undefined,
      );

      try {
        await requireAdminUser();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call redirect()', () => {
      expect(redirect).toHaveBeenCalledExactlyOnceWith('/session-ended');
      expect(result).toStrictEqual(new Error('NEXT_REDIRECT'));
    });
  });

  describe('when called, and getCurrentUser() resolves a member', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        UserFixtures.any,
      );

      try {
        await requireAdminUser();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call notFound()', () => {
      expect(notFound).toHaveBeenCalledExactlyOnceWith();
      expect(result).toStrictEqual(new Error('NEXT_HTTP_ERROR_FALLBACK;404'));
    });
  });

  describe('when called, and getCurrentUser() resolves an admin', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        UserFixtures.withRolesAdmin,
      );

      result = await requireAdminUser();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call notFound() or redirect()', () => {
      expect(notFound).not.toHaveBeenCalled();
      expect(redirect).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });
});

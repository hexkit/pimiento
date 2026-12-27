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
  redirect: vitest.fn((): never => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vitest.mock(import('./getCurrentUser.ts'), () => ({
  getCurrentUser: vitest.fn(),
}));

import { redirect } from 'next/navigation';

import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { getCurrentUser } from './getCurrentUser.ts';
import { requireCurrentUser } from './requireCurrentUser.ts';

describe(requireCurrentUser, () => {
  describe('when called, and getCurrentUser() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        undefined,
      );

      try {
        await requireCurrentUser();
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

  describe('when called, and getCurrentUser() resolves a user', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        UserFixtures.any,
      );

      result = await requireCurrentUser();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call redirect()', () => {
      expect(redirect).not.toHaveBeenCalled();
    });

    it('should return the user', () => {
      expect(result).toStrictEqual(UserFixtures.any);
    });
  });
});

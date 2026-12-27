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
}));
vitest.mock(import('../../users/server/requireCurrentUser.ts'), () => ({
  requireCurrentUser: vitest.fn(),
}));
vitest.mock(import('./findAdministrationRole.ts'), () => ({
  findAdministrationRole: vitest.fn(),
}));

import { notFound } from 'next/navigation';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { StoreAdministrationUnavailableError } from '../../stores/models/StoreAdministrationUnavailableError.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { requireCurrentUser } from '../../users/server/requireCurrentUser.ts';
import { findAdministrationRole } from './findAdministrationRole.ts';
import { requireAdministrationRole } from './requireAdministrationRole.ts';

describe(requireAdministrationRole, () => {
  describe('when called, and findAdministrationRole() resolves a role', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        requireCurrentUser as Mock<typeof requireCurrentUser>
      ).mockResolvedValueOnce(UserFixtures.any);
      (
        findAdministrationRole as Mock<typeof findAdministrationRole>
      ).mockResolvedValueOnce({ isSuccess: true, value: 'store-manager' });

      result = await requireAdministrationRole();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findAdministrationRole() with the current user', () => {
      expect(findAdministrationRole).toHaveBeenCalledExactlyOnceWith(
        UserFixtures.any,
      );
    });

    it('should not call notFound()', () => {
      expect(notFound).not.toHaveBeenCalled();
    });

    it('should return the role', () => {
      expect(result).toBe('store-manager');
    });
  });

  describe('when called, and findAdministrationRole() resolves no role', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        requireCurrentUser as Mock<typeof requireCurrentUser>
      ).mockResolvedValueOnce(UserFixtures.any);
      (
        findAdministrationRole as Mock<typeof findAdministrationRole>
      ).mockResolvedValueOnce({ isSuccess: true, value: undefined });

      try {
        await requireAdministrationRole();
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

  describe('when called, and findAdministrationRole() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        requireCurrentUser as Mock<typeof requireCurrentUser>
      ).mockResolvedValueOnce(UserFixtures.any);
      (
        findAdministrationRole as Mock<typeof findAdministrationRole>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      try {
        await requireAdministrationRole();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw a StoreAdministrationUnavailableError', () => {
      expect(result).toStrictEqual(
        new StoreAdministrationUnavailableError(
          HttpApiResultFixtures.anyFailure.code,
        ),
      );
    });
  });
});

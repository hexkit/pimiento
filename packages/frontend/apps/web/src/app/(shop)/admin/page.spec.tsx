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
vitest.mock(import('../../../users/server/getCurrentUser.ts'), () => ({
  getCurrentUser: vitest.fn(),
}));
vitest.mock(import('../../../admin/components/AdminOverview.tsx'), () => ({
  AdminOverview: vitest.fn<() => React.JSX.Element>(),
}));

import { notFound, redirect } from 'next/navigation';

import { AdminOverview } from '../../../admin/components/AdminOverview.tsx';
import { adminSections } from '../../../admin/data/adminSections.ts';
import { UserFixtures } from '../../../users/fixtures/UserFixtures.ts';
import { getCurrentUser } from '../../../users/server/getCurrentUser.ts';
import AdminPage from './page.tsx';

describe(AdminPage, () => {
  describe('when called, and getCurrentUser() resolves undefined', () => {
    let result: unknown;

    beforeAll(async () => {
      (getCurrentUser as Mock<typeof getCurrentUser>).mockResolvedValueOnce(
        undefined,
      );

      try {
        await AdminPage();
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
        await AdminPage();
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

      result = await AdminPage();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should render AdminOverview with the admin sections', () => {
      expect(result).toStrictEqual(<AdminOverview sections={adminSections} />);
    });
  });
});

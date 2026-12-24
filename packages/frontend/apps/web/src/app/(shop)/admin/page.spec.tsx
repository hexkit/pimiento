import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../../users/server/requireAdminUser.ts'), () => ({
  requireAdminUser: vitest.fn(),
}));
vitest.mock(import('../../../admin/components/AdminOverview.tsx'), () => ({
  AdminOverview: vitest.fn<() => React.JSX.Element>(),
}));

import { AdminOverview } from '../../../admin/components/AdminOverview.tsx';
import { adminSections } from '../../../admin/data/adminSections.ts';
import { requireAdminUser } from '../../../users/server/requireAdminUser.ts';
import AdminPage from './page.tsx';

describe(AdminPage, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await AdminPage();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call requireAdminUser()', () => {
      expect(requireAdminUser).toHaveBeenCalledExactlyOnceWith();
    });

    it('should render AdminOverview with the admin sections', () => {
      expect(result).toStrictEqual(<AdminOverview sections={adminSections} />);
    });
  });

  describe('when called, and requireAdminUser() rejects', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('NEXT_HTTP_ERROR_FALLBACK;404');

      (requireAdminUser as Mock<typeof requireAdminUser>).mockRejectedValueOnce(
        errorFixture,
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

    it('should throw the rejection', () => {
      expect(result).toBe(errorFixture);
    });
  });
});

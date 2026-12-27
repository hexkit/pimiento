import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../admin/server/requireAdministrationRole.ts'),
  () => ({
    requireAdministrationRole: vitest.fn(),
  }),
);
vitest.mock(import('../../../admin/components/AdminOverview.tsx'), () => ({
  AdminOverview: vitest.fn<() => React.JSX.Element>(),
}));

import { AdminOverview } from '../../../admin/components/AdminOverview.tsx';
import { adminSectionsByRole } from '../../../admin/data/adminSectionsByRole.ts';
import { type AdministrationRole } from '../../../admin/models/AdministrationRole.ts';
import { type AdminSection } from '../../../admin/models/AdminSection.ts';
import { requireAdministrationRole } from '../../../admin/server/requireAdministrationRole.ts';
import AdminPage from './page.tsx';

describe(AdminPage, () => {
  describe.each<[AdministrationRole, string[]]>([
    ['admin', ['/admin/stores', '/admin/currencies']],
    ['store-manager', ['/admin/stores']],
  ])(
    'when called, and requireAdministrationRole() resolves "%s"',
    (roleFixture: AdministrationRole, expectedHrefs: string[]) => {
      let result: unknown;

      beforeAll(async () => {
        (
          requireAdministrationRole as Mock<typeof requireAdministrationRole>
        ).mockResolvedValueOnce(roleFixture);

        result = await AdminPage();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call requireAdministrationRole()', () => {
        expect(requireAdministrationRole).toHaveBeenCalledExactlyOnceWith();
      });

      it('should render AdminOverview with the sections of the role', () => {
        expect(result).toStrictEqual(
          <AdminOverview sections={adminSectionsByRole[roleFixture]} />,
        );
        expect(
          adminSectionsByRole[roleFixture].map(
            (section: AdminSection): string => section.href,
          ),
        ).toStrictEqual(expectedHrefs);
      });
    },
  );

  describe('when called, and requireAdministrationRole() rejects', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('NEXT_HTTP_ERROR_FALLBACK;404');

      (
        requireAdministrationRole as Mock<typeof requireAdministrationRole>
      ).mockRejectedValueOnce(errorFixture);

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

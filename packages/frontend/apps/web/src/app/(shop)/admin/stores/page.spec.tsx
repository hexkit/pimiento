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
  import('../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(import('../../../../stores/server/storeHttpApi.ts'), () => ({
  searchStores: vitest.fn(),
}));
vitest.mock(
  import('../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(import('../../../../stores/components/StoreDirectory.tsx'), () => ({
  StoreDirectory: vitest.fn<() => React.JSX.Element>(),
}));

vitest.mock(import('../../../../users/server/requireCurrentUser.ts'), () => ({
  requireCurrentUser: vitest.fn(),
}));

import { type User } from '@pimiento/backend-http';

import { SessionFixtures } from '../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../sessions/server/runWithSessionToken.ts';
import { StoreDirectory } from '../../../../stores/components/StoreDirectory.tsx';
import { StoreFixtures } from '../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../stores/server/readStoreAdministrationResult.ts';
import { searchStores } from '../../../../stores/server/storeHttpApi.ts';
import { UserFixtures } from '../../../../users/fixtures/UserFixtures.ts';
import { requireCurrentUser } from '../../../../users/server/requireCurrentUser.ts';
import AdminStoresPage from './page.tsx';

describe(AdminStoresPage, () => {
  describe.each<[string, User, boolean]>([
    ['an admin', UserFixtures.withRolesAdmin, true],
    ['a member', UserFixtures.any, false],
  ])(
    'when called, and requireCurrentUser() resolves %s',
    (_: string, userFixture: User, expectedIsAdmin: boolean) => {
      let result: unknown;

      beforeAll(async () => {
        (
          requireCurrentUser as Mock<typeof requireCurrentUser>
        ).mockResolvedValueOnce(userFixture);
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (searchStores as Mock<typeof searchStores>).mockResolvedValueOnce({
          isSuccess: true,
          value: StoreFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(StoreFixtures.anyPage);

        result = await AdminStoresPage({
          params: Promise.resolve({}),
          searchParams: Promise.resolve({ page: '2' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchStores() with the session token and the page', () => {
        expect(searchStores).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          { page: 2, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: StoreFixtures.anyPage,
        });
      });

      it('should render StoreDirectory with the page', () => {
        expect(result).toStrictEqual(
          <StoreDirectory
            isAdmin={expectedIsAdmin}
            storePage={StoreFixtures.anyPage}
          />,
        );
      });
    },
  );
});

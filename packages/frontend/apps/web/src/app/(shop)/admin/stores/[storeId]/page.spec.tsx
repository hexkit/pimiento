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
  import('../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../stores/server/getStoreAdministration.ts'),
  () => ({
    getStoreAdministration: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../stores/components/StoreAdministrationOverview.tsx'),
  () => ({
    StoreAdministrationOverview: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { SessionFixtures } from '../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';
import { StoreAdministrationOverview } from '../../../../../stores/components/StoreAdministrationOverview.tsx';
import { StoreFixtures } from '../../../../../stores/fixtures/StoreFixtures.ts';
import { getStoreAdministration } from '../../../../../stores/server/getStoreAdministration.ts';
import { readStoreAdministrationResult } from '../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStorePage from './page.tsx';

describe(AdminStorePage, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        getStoreAdministration as Mock<typeof getStoreAdministration>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreFixtures.anyAdministration,
      });
      (
        readStoreAdministrationResult as Mock<
          typeof readStoreAdministrationResult
        >
      ).mockReturnValueOnce(StoreFixtures.anyAdministration);

      result = await AdminStorePage({
        params: Promise.resolve({ storeId: StoreFixtures.any.id }),
        searchParams: Promise.resolve({}),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getStoreAdministration() with the session token and the store id', () => {
      expect(getStoreAdministration).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
      );
    });

    it('should render StoreAdministrationOverview with the administration', () => {
      expect(result).toStrictEqual(
        <StoreAdministrationOverview
          administration={StoreFixtures.anyAdministration}
        />,
      );
    });
  });
});

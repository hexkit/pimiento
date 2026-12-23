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
  import('../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../fulfillment/server/shippingProfileHttpApi.ts'),
  () => ({
    searchShippingProfiles: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../fulfillment/components/ShippingProfileDirectory.tsx'),
  () => ({
    ShippingProfileDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ShippingProfileDirectory } from '../../../../../../fulfillment/components/ShippingProfileDirectory.tsx';
import { ShippingProfileFixtures } from '../../../../../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { searchShippingProfiles } from '../../../../../../fulfillment/server/shippingProfileHttpApi.ts';
import { SessionFixtures } from '../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreShippingProfilesPage from './page.tsx';

describe(AdminStoreShippingProfilesPage, () => {
  describe.each<[string, string | undefined, number]>([
    ['no page', undefined, 1],
    ['page 3', '3', 3],
    ['an invalid page', 'last', 1],
  ])(
    'having %s',
    (_: string, pageFixture: string | undefined, expectedPage: number) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          (
            runWithSessionToken as Mock<typeof runWithSessionToken>
          ).mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          );
          (
            searchShippingProfiles as Mock<typeof searchShippingProfiles>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: ShippingProfileFixtures.anyPage,
          });
          (
            readStoreAdministrationResult as Mock<
              typeof readStoreAdministrationResult
            >
          ).mockReturnValueOnce(ShippingProfileFixtures.anyPage);

          result = await AdminStoreShippingProfilesPage({
            params: Promise.resolve({ storeId: StoreFixtures.any.id }),
            searchParams: Promise.resolve(
              pageFixture === undefined ? {} : { page: pageFixture },
            ),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchShippingProfiles() with the store id and the page', () => {
          expect(searchShippingProfiles).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            StoreFixtures.any.id,
            { page: expectedPage, pageSize: 20 },
          );
        });

        it('should render ShippingProfileDirectory with the page and the store id', () => {
          expect(result).toStrictEqual(
            <ShippingProfileDirectory
              shippingProfilePage={ShippingProfileFixtures.anyPage}
              storeId={StoreFixtures.any.id}
            />,
          );
        });
      });
    },
  );
});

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
  import('../../../../../../fulfillment/server/fulfillmentSetHttpApi.ts'),
  () => ({
    searchFulfillmentSets: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../fulfillment/components/FulfillmentSetDirectory.tsx'),
  () => ({
    FulfillmentSetDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { FulfillmentSetDirectory } from '../../../../../../fulfillment/components/FulfillmentSetDirectory.tsx';
import { FulfillmentSetFixtures } from '../../../../../../fulfillment/fixtures/FulfillmentSetFixtures.ts';
import { searchFulfillmentSets } from '../../../../../../fulfillment/server/fulfillmentSetHttpApi.ts';
import { SessionFixtures } from '../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreFulfillmentSetsPage from './page.tsx';

describe(AdminStoreFulfillmentSetsPage, () => {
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
            searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: FulfillmentSetFixtures.anyPage,
          });
          (
            readStoreAdministrationResult as Mock<
              typeof readStoreAdministrationResult
            >
          ).mockReturnValueOnce(FulfillmentSetFixtures.anyPage);

          result = await AdminStoreFulfillmentSetsPage({
            params: Promise.resolve({ storeId: StoreFixtures.any.id }),
            searchParams: Promise.resolve(
              pageFixture === undefined ? {} : { page: pageFixture },
            ),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchFulfillmentSets() with the store id and the page', () => {
          expect(searchFulfillmentSets).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            StoreFixtures.any.id,
            { page: expectedPage, pageSize: 20 },
          );
        });

        it('should render FulfillmentSetDirectory with the page and the store id', () => {
          expect(result).toStrictEqual(
            <FulfillmentSetDirectory
              fulfillmentSetPage={FulfillmentSetFixtures.anyPage}
              storeId={StoreFixtures.any.id}
            />,
          );
        });
      });
    },
  );
});

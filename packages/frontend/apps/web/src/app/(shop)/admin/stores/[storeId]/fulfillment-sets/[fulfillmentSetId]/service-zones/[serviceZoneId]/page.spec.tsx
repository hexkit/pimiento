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
  import('../../../../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../../../fulfillment/server/findFulfillmentSet.ts'),
  () => ({
    findFulfillmentSet: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../../../fulfillment/server/findServiceZone.ts'),
  () => ({
    findServiceZone: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../../../fulfillment/server/geoZoneHttpApi.ts'),
  () => ({
    searchGeoZones: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts'),
  () => ({
    readFulfillmentAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../../../fulfillment/components/GeoZoneDirectory.tsx'),
  () => ({
    GeoZoneDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { GeoZoneDirectory } from '../../../../../../../../../fulfillment/components/GeoZoneDirectory.tsx';
import { FulfillmentSetFixtures } from '../../../../../../../../../fulfillment/fixtures/FulfillmentSetFixtures.ts';
import { GeoZoneFixtures } from '../../../../../../../../../fulfillment/fixtures/GeoZoneFixtures.ts';
import { ServiceZoneFixtures } from '../../../../../../../../../fulfillment/fixtures/ServiceZoneFixtures.ts';
import { findFulfillmentSet } from '../../../../../../../../../fulfillment/server/findFulfillmentSet.ts';
import { findServiceZone } from '../../../../../../../../../fulfillment/server/findServiceZone.ts';
import { searchGeoZones } from '../../../../../../../../../fulfillment/server/geoZoneHttpApi.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { SessionFixtures } from '../../../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../../../sessions/server/runWithSessionToken.ts';
import AdminServiceZonePage from './page.tsx';

describe(AdminServiceZonePage, () => {
  describe.each<[string, string | undefined, number]>([
    ['no page', undefined, 1],
    ['page 4', '4', 4],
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
            findFulfillmentSet as Mock<typeof findFulfillmentSet>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: FulfillmentSetFixtures.any,
          });
          (
            findServiceZone as Mock<typeof findServiceZone>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: ServiceZoneFixtures.any,
          });
          (searchGeoZones as Mock<typeof searchGeoZones>).mockResolvedValueOnce(
            {
              isSuccess: true,
              value: GeoZoneFixtures.anyPage,
            },
          );
          (
            readFulfillmentAdministrationResult as Mock<
              typeof readFulfillmentAdministrationResult
            >
          ).mockImplementationOnce((pageResult) =>
            pageResult.isSuccess ? pageResult.value : undefined,
          );

          result = await AdminServiceZonePage({
            params: Promise.resolve(ServiceZoneFixtures.anyPath),
            searchParams: Promise.resolve(
              pageFixture === undefined ? {} : { page: pageFixture },
            ),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call findFulfillmentSet() with the store id and the fulfillment set id', () => {
          expect(findFulfillmentSet).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            ServiceZoneFixtures.anyPath.storeId,
            ServiceZoneFixtures.anyPath.fulfillmentSetId,
          );
        });

        it('should call findServiceZone() with the service zone path', () => {
          expect(findServiceZone).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            ServiceZoneFixtures.anyPath,
          );
        });

        it('should call searchGeoZones() with the page', () => {
          expect(searchGeoZones).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            ServiceZoneFixtures.anyPath,
            { page: expectedPage, pageSize: 20 },
          );
        });

        it('should render GeoZoneDirectory', () => {
          expect(result).toStrictEqual(
            <GeoZoneDirectory
              fulfillmentSet={FulfillmentSetFixtures.any}
              geoZonePage={GeoZoneFixtures.anyPage}
              serviceZone={ServiceZoneFixtures.any}
            />,
          );
        });
      });
    },
  );
});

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
  import('../../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/findShippingProfile.ts'),
  () => ({
    findShippingProfile: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/shippingOptionHttpApi.ts'),
  () => ({
    searchShippingOptions: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/listServiceZoneChoices.ts'),
  () => ({
    listServiceZoneChoices: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../currencies/server/currencyHttpApi.ts'),
  () => ({
    listCurrencies: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts'),
  () => ({
    readFulfillmentAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/components/ShippingProfileOverview.tsx'),
  () => ({
    ShippingProfileOverview: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { CurrencyFixtures } from '../../../../../../../currencies/fixtures/CurrencyFixtures.ts';
import { listCurrencies } from '../../../../../../../currencies/server/currencyHttpApi.ts';
import { ShippingProfileOverview } from '../../../../../../../fulfillment/components/ShippingProfileOverview.tsx';
import { ShippingOptionFixtures } from '../../../../../../../fulfillment/fixtures/ShippingOptionFixtures.ts';
import { ShippingProfileFixtures } from '../../../../../../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { findShippingProfile } from '../../../../../../../fulfillment/server/findShippingProfile.ts';
import { listServiceZoneChoices } from '../../../../../../../fulfillment/server/listServiceZoneChoices.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { searchShippingOptions } from '../../../../../../../fulfillment/server/shippingOptionHttpApi.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import AdminShippingProfilePage from './page.tsx';

describe(AdminShippingProfilePage, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        findShippingProfile as Mock<typeof findShippingProfile>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingProfileFixtures.any,
      });
      (
        searchShippingOptions as Mock<typeof searchShippingOptions>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingOptionFixtures.anyPage,
      });
      (
        listServiceZoneChoices as Mock<typeof listServiceZoneChoices>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: [ShippingOptionFixtures.anyServiceZoneChoice],
      });
      (listCurrencies as Mock<typeof listCurrencies>).mockResolvedValueOnce({
        isSuccess: true,
        value: CurrencyFixtures.anyList,
      });
      (
        readFulfillmentAdministrationResult as Mock<
          typeof readFulfillmentAdministrationResult
        >
      ).mockImplementationOnce((pageResult) =>
        pageResult.isSuccess ? pageResult.value : undefined,
      );

      result = await AdminShippingProfilePage({
        params: Promise.resolve({
          shippingProfileId: ShippingProfileFixtures.any.id,
          storeId: ShippingProfileFixtures.any.storeId,
        }),
        searchParams: Promise.resolve({ page: '2' }),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findShippingProfile() with the store id and the shipping profile id', () => {
      expect(findShippingProfile).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ShippingProfileFixtures.any.storeId,
        ShippingProfileFixtures.any.id,
      );
    });

    it('should call searchShippingOptions() with the page', () => {
      expect(searchShippingOptions).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ShippingProfileFixtures.any.storeId,
        ShippingProfileFixtures.any.id,
        { page: 2, pageSize: 20 },
      );
    });

    it('should list the service zones of the store and the currencies', () => {
      expect(listServiceZoneChoices).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ShippingProfileFixtures.any.storeId,
      );
      expect(listCurrencies).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
      );
    });

    it('should call readFulfillmentAdministrationResult() with the values', () => {
      expect(
        readFulfillmentAdministrationResult,
      ).toHaveBeenCalledExactlyOnceWith({
        isSuccess: true,
        value: [
          ShippingProfileFixtures.any,
          ShippingOptionFixtures.anyPage,
          [ShippingOptionFixtures.anyServiceZoneChoice],
          CurrencyFixtures.anyList,
        ],
      });
    });

    it('should render ShippingProfileOverview', () => {
      expect(result).toStrictEqual(
        <ShippingProfileOverview
          currencies={CurrencyFixtures.anyList.currencies}
          serviceZoneChoices={[ShippingOptionFixtures.anyServiceZoneChoice]}
          shippingOptionPage={ShippingOptionFixtures.anyPage}
          shippingProfile={ShippingProfileFixtures.any}
        />,
      );
    });
  });
});

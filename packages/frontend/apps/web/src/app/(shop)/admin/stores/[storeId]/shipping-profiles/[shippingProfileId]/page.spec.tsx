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

import { ShippingProfileOverview } from '../../../../../../../fulfillment/components/ShippingProfileOverview.tsx';
import { ShippingProfileFixtures } from '../../../../../../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { findShippingProfile } from '../../../../../../../fulfillment/server/findShippingProfile.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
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
        readFulfillmentAdministrationResult as Mock<
          typeof readFulfillmentAdministrationResult
        >
      ).mockReturnValueOnce(ShippingProfileFixtures.any);

      result = await AdminShippingProfilePage({
        params: Promise.resolve({
          shippingProfileId: ShippingProfileFixtures.any.id,
          storeId: ShippingProfileFixtures.any.storeId,
        }),
        searchParams: Promise.resolve({}),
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

    it('should call readFulfillmentAdministrationResult() with the result', () => {
      expect(
        readFulfillmentAdministrationResult,
      ).toHaveBeenCalledExactlyOnceWith({
        isSuccess: true,
        value: ShippingProfileFixtures.any,
      });
    });

    it('should render ShippingProfileOverview', () => {
      expect(result).toStrictEqual(
        <ShippingProfileOverview
          shippingProfile={ShippingProfileFixtures.any}
        />,
      );
    });
  });
});

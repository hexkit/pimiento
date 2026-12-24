import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./fulfillmentSetHttpApi.ts'), () => ({
  searchFulfillmentSets: vitest.fn(),
}));
vitest.mock(import('./serviceZoneHttpApi.ts'), () => ({
  searchServiceZones: vitest.fn(),
}));

import { type ServiceZonePage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { searchFulfillmentSets } from './fulfillmentSetHttpApi.ts';
import { listServiceZoneChoices } from './listServiceZoneChoices.ts';
import { searchServiceZones } from './serviceZoneHttpApi.ts';

describe(listServiceZoneChoices, () => {
  describe('when called, and searchFulfillmentSets() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await listServiceZoneChoices(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call searchServiceZones()', () => {
      expect(searchServiceZones).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe.each<
    [string, HttpApiResult<ServiceZonePage>, HttpApiResult<unknown>]
  >([
    [
      'a page',
      { isSuccess: true, value: ServiceZoneFixtures.anyPage },
      {
        isSuccess: true,
        value: [ShippingOptionFixtures.anyServiceZoneChoice],
      },
    ],
    [
      'a "fulfillment-set-not-found" failure',
      { code: 'fulfillment-set-not-found', isSuccess: false },
      { isSuccess: true, value: [] },
    ],
    [
      'another failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and searchServiceZones() resolves %s',
    (
      _: string,
      serviceZonesResultFixture: HttpApiResult<ServiceZonePage>,
      expected: HttpApiResult<unknown>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          searchFulfillmentSets as Mock<typeof searchFulfillmentSets>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: {
            ...FulfillmentSetFixtures.anyPage,
            items: [FulfillmentSetFixtures.any],
          },
        });
        (
          searchServiceZones as Mock<typeof searchServiceZones>
        ).mockResolvedValueOnce(serviceZonesResultFixture);

        result = await listServiceZoneChoices(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchFulfillmentSets() with the store id', () => {
        expect(searchFulfillmentSets).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 1, pageSize: 50 },
        );
      });

      it('should call searchServiceZones() with the fulfillment set id', () => {
        expect(searchServiceZones).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          FulfillmentSetFixtures.any.id,
          { page: 1, pageSize: 50 },
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});

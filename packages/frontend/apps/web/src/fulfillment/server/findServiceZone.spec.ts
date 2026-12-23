import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type ServiceZone } from '@pimiento/backend-http';

vitest.mock(import('./serviceZoneHttpApi.ts'), () => ({
  searchServiceZones: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { findServiceZone } from './findServiceZone.ts';
import { searchServiceZones } from './serviceZoneHttpApi.ts';

describe(findServiceZone, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        searchServiceZones as Mock<typeof searchServiceZones>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ServiceZoneFixtures.anyPage,
      });

      await findServiceZone(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchServiceZones() with the id and a single item page', () => {
      expect(searchServiceZones).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath.storeId,
        ServiceZoneFixtures.anyPath.fulfillmentSetId,
        {
          ids: [ServiceZoneFixtures.anyPath.serviceZoneId],
          page: 1,
          pageSize: 1,
        },
      );
    });
  });

  describe('when called, and searchServiceZones() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchServiceZones as Mock<typeof searchServiceZones>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await findServiceZone(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and searchServiceZones() resolves an empty page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchServiceZones as Mock<typeof searchServiceZones>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: { ...ServiceZoneFixtures.anyPage, items: [] },
      });

      result = await findServiceZone(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a "service-zone-not-found" failure', () => {
      const expected: HttpApiResult<ServiceZone> = {
        code: 'service-zone-not-found',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and searchServiceZones() resolves a page with the service zone', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchServiceZones as Mock<typeof searchServiceZones>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ServiceZoneFixtures.anyPage,
      });

      result = await findServiceZone(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the service zone', () => {
      const expected: HttpApiResult<ServiceZone> = {
        isSuccess: true,
        value: ServiceZoneFixtures.any,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});

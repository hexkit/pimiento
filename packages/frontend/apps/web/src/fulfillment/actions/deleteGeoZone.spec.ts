import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/cache'), () => ({
  revalidatePath: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/geoZoneHttpApi.ts'), () => ({
  deleteGeoZone: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteGeoZone as deleteGeoZoneInHttpApi } from '../server/geoZoneHttpApi.ts';
import { deleteGeoZone } from './deleteGeoZone.ts';

const PREVIOUS_STATE_FIXTURE: FulfillmentChangeState = {
  failureCode: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', ServiceZoneFixtures.anyPath.storeId);
  formData.set(
    'fulfillmentSetId',
    ServiceZoneFixtures.anyPath.fulfillmentSetId,
  );
  formData.set('serviceZoneId', ServiceZoneFixtures.anyPath.serviceZoneId);
  formData.set('geoZoneId', GeoZoneFixtures.withTypeCountry.id);

  return formData;
}

describe(deleteGeoZone, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteGeoZone(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidatePath()', () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      const expected: FulfillmentChangeState = {
        failureCode: HttpApiResultFixtures.anyFailure.code,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and runWithSessionToken() resolves a success', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        deleteGeoZoneInHttpApi as Mock<typeof deleteGeoZoneInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteGeoZone(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteGeoZone() in the HTTP API with the session token, the service zone path and the geo zone id', () => {
      expect(deleteGeoZoneInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath,
        GeoZoneFixtures.withTypeCountry.id,
      );
    });

    it('should call revalidatePath() for the service zone page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]/service-zones/[serviceZoneId]',
        'page',
      );
    });

    it('should return no failure', () => {
      const expected: FulfillmentChangeState = { failureCode: undefined };

      expect(result).toStrictEqual(expected);
    });
  });
});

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
vitest.mock(import('../server/serviceZoneHttpApi.ts'), () => ({
  deleteServiceZone: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteServiceZone as deleteServiceZoneInHttpApi } from '../server/serviceZoneHttpApi.ts';
import { deleteServiceZone } from './deleteServiceZone.ts';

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

  return formData;
}

describe(deleteServiceZone, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteServiceZone(PREVIOUS_STATE_FIXTURE, buildFormData());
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
        deleteServiceZoneInHttpApi as Mock<typeof deleteServiceZoneInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteServiceZone(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteServiceZone() in the HTTP API with the session token and the service zone identifiers', () => {
      expect(deleteServiceZoneInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ServiceZoneFixtures.anyPath.storeId,
        ServiceZoneFixtures.anyPath.fulfillmentSetId,
        ServiceZoneFixtures.anyPath.serviceZoneId,
      );
    });

    it('should call revalidatePath() for the fulfillment set page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]',
        'page',
      );
    });

    it('should return no failure', () => {
      const expected: FulfillmentChangeState = { failureCode: undefined };

      expect(result).toStrictEqual(expected);
    });
  });
});

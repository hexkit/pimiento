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
  createServiceZone: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { type ServiceZoneCreationState } from '../models/ServiceZoneCreationState.ts';
import { createServiceZone as createServiceZoneInHttpApi } from '../server/serviceZoneHttpApi.ts';
import { createServiceZone } from './createServiceZone.ts';

const PREVIOUS_STATE_FIXTURE: ServiceZoneCreationState = {
  createdName: undefined,
  failureCode: undefined,
  name: '',
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('fulfillmentSetId', FulfillmentSetFixtures.any.id);
  formData.set('name', ServiceZoneFixtures.any.name);

  return formData;
}

describe(createServiceZone, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await createServiceZone(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidatePath()', () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('should return the failure and keep the name', () => {
      const expected: ServiceZoneCreationState = {
        createdName: undefined,
        failureCode: HttpApiResultFixtures.anyFailure.code,
        name: ServiceZoneFixtures.any.name,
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
        createServiceZoneInHttpApi as Mock<typeof createServiceZoneInHttpApi>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ServiceZoneFixtures.any,
      });

      result = await createServiceZone(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call createServiceZone() in the HTTP API with the session token, the store id, the fulfillment set id and the name', () => {
      expect(createServiceZoneInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        FulfillmentSetFixtures.any.id,
        { name: ServiceZoneFixtures.any.name },
      );
    });

    it('should call revalidatePath() for the fulfillment set page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]',
        'page',
      );
    });

    it('should return the created name and clear the field', () => {
      const expected: ServiceZoneCreationState = {
        createdName: ServiceZoneFixtures.any.name,
        failureCode: undefined,
        name: '',
      };

      expect(result).toStrictEqual(expected);
    });
  });
});

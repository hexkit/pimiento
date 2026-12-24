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
vitest.mock(import('../server/priceRegionHttpApi.ts'), () => ({
  deletePriceRegion: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.ts';
import { deletePriceRegion as deletePriceRegionInHttpApi } from '../server/priceRegionHttpApi.ts';
import { deletePriceRegion } from './deletePriceRegion.ts';

const PREVIOUS_STATE_FIXTURE: DeletionState = {
  failureCode: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);
  formData.set('priceRegionId', PriceRegionFixtures.any.id);

  return formData;
}

describe(deletePriceRegion, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deletePriceRegion(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidatePath()', () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      const expected: DeletionState = {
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
        deletePriceRegionInHttpApi as Mock<typeof deletePriceRegionInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deletePriceRegion(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deletePriceRegion() in the HTTP API with the session token, the store id and the price region id', () => {
      expect(deletePriceRegionInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        PriceRegionFixtures.any.id,
      );
    });

    it('should call revalidatePath() for the price region pages', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/price-regions',
        'page',
      );
    });

    it('should return no failure', () => {
      const expected: DeletionState = { failureCode: undefined };

      expect(result).toStrictEqual(expected);
    });
  });
});

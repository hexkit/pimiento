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
  updatePriceRegion: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.ts';
import { type PriceRegionFormState } from '../models/PriceRegionFormState.ts';
import { updatePriceRegion as updatePriceRegionInHttpApi } from '../server/priceRegionHttpApi.ts';
import { updatePriceRegion } from './updatePriceRegion.ts';

const PREVIOUS_STATE_FIXTURE: PriceRegionFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(countryCodes: readonly string[]): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', PriceRegionFixtures.any.storeId);
  formData.append('priceRegionId', PriceRegionFixtures.any.id);
  formData.append('name', PriceRegionFixtures.any.name);
  formData.append('currencyCode', PriceRegionFixtures.any.currencyCode);

  formData.append('pricesIncludeTax', 'true');

  for (const countryCode of countryCodes) {
    formData.append('countryCodes', countryCode);
  }

  return formData;
}

describe(updatePriceRegion, () => {
  describe('having no countries', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await updatePriceRegion(
          PREVIOUS_STATE_FIXTURE,
          buildFormData([]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        const expected: PriceRegionFormState = {
          failureCode: 'invalid-request',
          savedCount: 2,
          savedName: undefined,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having countries', () => {
    describe('when called, and runWithSessionToken() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

        result = await updatePriceRegion(
          PREVIOUS_STATE_FIXTURE,
          buildFormData(PriceRegionFixtures.any.countryCodes),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call revalidatePath()', () => {
        expect(revalidatePath).not.toHaveBeenCalled();
      });

      it('should return the failure', () => {
        const expected: PriceRegionFormState = {
          failureCode: HttpApiResultFixtures.anyFailure.code,
          savedCount: 2,
          savedName: undefined,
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
          updatePriceRegionInHttpApi as Mock<typeof updatePriceRegionInHttpApi>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: PriceRegionFixtures.any,
        });

        result = await updatePriceRegion(
          PREVIOUS_STATE_FIXTURE,
          buildFormData(PriceRegionFixtures.any.countryCodes),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call updatePriceRegion() in the HTTP API with the session token, the store id, the price region id and the fields', () => {
        expect(updatePriceRegionInHttpApi).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          PriceRegionFixtures.any.storeId,
          PriceRegionFixtures.any.id,
          {
            countryCodes: PriceRegionFixtures.any.countryCodes,
            currencyCode: PriceRegionFixtures.any.currencyCode,
            name: PriceRegionFixtures.any.name,
            pricesIncludeTax: true,
          },
        );
      });

      it('should call revalidatePath() for the price region pages', () => {
        expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
          '/admin/stores/[storeId]/price-regions',
          'page',
        );
      });

      it('should return the saved price region', () => {
        const expected: PriceRegionFormState = {
          failureCode: undefined,
          savedCount: 3,
          savedName: PriceRegionFixtures.any.name,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});

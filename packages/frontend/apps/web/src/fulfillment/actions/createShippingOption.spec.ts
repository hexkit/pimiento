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
vitest.mock(import('../server/shippingOptionHttpApi.ts'), () => ({
  createShippingOption: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { type ShippingOptionFormState } from '../models/ShippingOptionFormState.ts';
import { createShippingOption as createShippingOptionInHttpApi } from '../server/shippingOptionHttpApi.ts';
import { createShippingOption } from './createShippingOption.ts';

const PREVIOUS_STATE_FIXTURE: ShippingOptionFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('storeId', ShippingOptionFixtures.any.storeId);
  formData.append(
    'shippingProfileId',
    ShippingOptionFixtures.any.shippingProfileId,
  );
  formData.append('name', ShippingOptionFixtures.any.name);
  formData.append('serviceZoneId', ShippingOptionFixtures.any.serviceZoneId);
  formData.append('priceCurrencyCode', 'usd');
  formData.append('priceAmount', '10.50');

  return formData;
}

describe(createShippingOption, () => {
  describe('having an invalid amount', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        const formData: FormData = buildFormData();

        formData.set('priceAmount', 'a lot');

        result = await createShippingOption(PREVIOUS_STATE_FIXTURE, formData);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        expect(result).toStrictEqual({
          failureCode: 'invalid-request',
          savedCount: 2,
          savedName: undefined,
        });
      });
    });
  });

  describe('having no prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        const formData: FormData = buildFormData();

        formData.delete('priceCurrencyCode');
        formData.delete('priceAmount');

        result = await createShippingOption(PREVIOUS_STATE_FIXTURE, formData);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        expect(result).toStrictEqual({
          failureCode: 'invalid-request',
          savedCount: 2,
          savedName: undefined,
        });
      });
    });
  });

  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await createShippingOption(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidatePath()', () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual({
        failureCode: HttpApiResultFixtures.anyFailure.code,
        savedCount: 2,
        savedName: undefined,
      });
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
        createShippingOptionInHttpApi as Mock<
          typeof createShippingOptionInHttpApi
        >
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ShippingOptionFixtures.any,
      });

      result = await createShippingOption(
        PREVIOUS_STATE_FIXTURE,
        buildFormData(),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(createShippingOptionInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ShippingOptionFixtures.any.storeId,
        ShippingOptionFixtures.any.shippingProfileId,
        {
          name: ShippingOptionFixtures.any.name,
          priceSet: {
            prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
          },
          serviceZoneId: ShippingOptionFixtures.any.serviceZoneId,
        },
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({
        failureCode: undefined,
        savedCount: 3,
        savedName: ShippingOptionFixtures.any.name,
      });
    });
  });
});

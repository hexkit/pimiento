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
vitest.mock(import('../server/currencyHttpApi.ts'), () => ({
  updateCurrency: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.ts';
import { type CurrencyFormState } from '../models/CurrencyFormState.ts';
import { updateCurrency as updateCurrencyInHttpApi } from '../server/currencyHttpApi.ts';
import { updateCurrency } from './updateCurrency.ts';

const PREVIOUS_STATE_FIXTURE: CurrencyFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.append('code', CurrencyFixtures.any.code);
  formData.append('decimalDigits', String(CurrencyFixtures.any.decimalDigits));
  formData.append('name', CurrencyFixtures.any.name);
  formData.append('nativeSymbol', CurrencyFixtures.any.nativeSymbol);
  formData.append('symbol', CurrencyFixtures.any.symbol);

  return formData;
}

describe(updateCurrency, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await updateCurrency(PREVIOUS_STATE_FIXTURE, buildFormData());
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
        updateCurrencyInHttpApi as Mock<typeof updateCurrencyInHttpApi>
      ).mockResolvedValueOnce({ isSuccess: true, value: CurrencyFixtures.any });

      result = await updateCurrency(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token and the fields', () => {
      expect(updateCurrencyInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        CurrencyFixtures.any.code,
        {
          decimalDigits: CurrencyFixtures.any.decimalDigits,
          name: CurrencyFixtures.any.name,
          nativeSymbol: CurrencyFixtures.any.nativeSymbol,
          symbol: CurrencyFixtures.any.symbol,
        },
      );
    });

    it('should call revalidatePath() for the page', () => {
      expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
        '/admin/currencies',
        'page',
      );
    });

    it('should return the new state', () => {
      expect(result).toStrictEqual({
        failureCode: undefined,
        savedCount: 3,
        savedName: CurrencyFixtures.any.name,
      });
    });
  });
});

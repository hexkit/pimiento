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
  import('../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(import('../../../../currencies/server/currencyHttpApi.ts'), () => ({
  listCurrencies: vitest.fn(),
}));
vitest.mock(
  import('../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(import('../../../../users/server/requireAdminUser.ts'), () => ({
  requireAdminUser: vitest.fn(),
}));
vitest.mock(
  import('../../../../currencies/components/CurrencyDirectory.tsx'),
  () => ({
    CurrencyDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { type CurrencyList } from '@pimiento/backend-http';

import { CurrencyDirectory } from '../../../../currencies/components/CurrencyDirectory.tsx';
import { CurrencyFixtures } from '../../../../currencies/fixtures/CurrencyFixtures.ts';
import { listCurrencies } from '../../../../currencies/server/currencyHttpApi.ts';
import { type HttpApiResult } from '../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../sessions/server/runWithSessionToken.ts';
import { readStoreAdministrationResult } from '../../../../stores/server/readStoreAdministrationResult.ts';
import { requireAdminUser } from '../../../../users/server/requireAdminUser.ts';
import AdminCurrenciesPage from './page.tsx';

describe(AdminCurrenciesPage, () => {
  describe('when called', () => {
    let currenciesResultFixture: HttpApiResult<CurrencyList>;
    let result: unknown;

    beforeAll(async () => {
      currenciesResultFixture = {
        isSuccess: true,
        value: CurrencyFixtures.anyList,
      };

      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(currenciesResultFixture);
      (
        readStoreAdministrationResult as Mock<
          typeof readStoreAdministrationResult
        >
      ).mockReturnValueOnce(CurrencyFixtures.anyList);

      result = await AdminCurrenciesPage();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should list the currencies with the session token', () => {
      expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
        listCurrencies,
      );
    });

    it('should call readStoreAdministrationResult() with the result', () => {
      expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith(
        currenciesResultFixture,
      );
    });

    it('should render CurrencyDirectory', () => {
      expect(result).toStrictEqual(
        <CurrencyDirectory currencies={CurrencyFixtures.anyList.currencies} />,
      );
    });
  });

  describe('when called, and requireAdminUser() rejects', () => {
    let errorFixture: Error;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = new Error('NEXT_HTTP_ERROR_FALLBACK;404');

      (requireAdminUser as Mock<typeof requireAdminUser>).mockRejectedValueOnce(
        errorFixture,
      );

      try {
        await AdminCurrenciesPage();
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not list the currencies', () => {
      expect(runWithSessionToken).not.toHaveBeenCalled();
    });

    it('should throw the rejection', () => {
      expect(result).toBe(errorFixture);
    });
  });
});

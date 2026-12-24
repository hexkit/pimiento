import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../environment/server/readWebEnvironment.ts'), () => ({
  readWebEnvironment: vitest.fn(),
}));
vitest.mock(import('../../http/api/deleteFromHttpApi.ts'), () => ({
  deleteFromHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/getFromHttpApi.ts'), () => ({
  getFromHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/patchToHttpApi.ts'), () => ({
  patchToHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/postToHttpApi.ts'), () => ({
  postToHttpApi: vitest.fn(),
}));

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.ts';
import {
  createCurrency,
  deleteCurrency,
  listCurrencies,
  updateCurrency,
} from './currencyHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(createCurrency, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: CurrencyFixtures.any,
      });

      result = await createCurrency(ACCESS_TOKEN_FIXTURE, CurrencyFixtures.any);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the path and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/currencies',
        CurrencyFixtures.any,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: CurrencyFixtures.any,
      });
    });
  });
});

describe(deleteCurrency, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteCurrency(ACCESS_TOKEN_FIXTURE, '../usd');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/currencies/..%2Fusd',

        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(listCurrencies, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: CurrencyFixtures.anyList,
      });

      result = await listCurrencies(ACCESS_TOKEN_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the path and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/currencies',

        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: CurrencyFixtures.anyList,
      });
    });
  });
});

describe(updateCurrency, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: CurrencyFixtures.any,
      });

      result = await updateCurrency(ACCESS_TOKEN_FIXTURE, '../usd', {
        name: CurrencyFixtures.any.name,
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call patchToHttpApi() with the path and the bearer token', () => {
      expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/currencies/..%2Fusd',
        { name: CurrencyFixtures.any.name },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: CurrencyFixtures.any,
      });
    });
  });
});

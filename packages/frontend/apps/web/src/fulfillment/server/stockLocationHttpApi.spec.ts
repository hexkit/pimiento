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

import { type StockLocationCreation } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { type StockLocationSearchCriteria } from '../models/StockLocationSearchCriteria.ts';
import {
  createStockLocation,
  deleteStockLocation,
  searchStockLocations,
  updateStockLocation,
} from './stockLocationHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const STOCK_LOCATION_CREATION_FIXTURE: StockLocationCreation = {
  address: StockLocationFixtures.any.address,
  name: StockLocationFixtures.any.name,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(createStockLocation, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.any,
      });

      result = await createStockLocation(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        STOCK_LOCATION_CREATION_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the stock locations path, the creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/stock-locations`,
        STOCK_LOCATION_CREATION_FIXTURE,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StockLocationFixtures.any,
      });
    });
  });
});

describe(deleteStockLocation, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      beforeAll(async () => {
        arrangeWebEnvironment();
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        await deleteStockLocation(ACCESS_TOKEN_FIXTURE, '../users', 'a/b');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the encoded path', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/stores/..%2Fusers/stock-locations/a%2Fb',
          BEARER_HEADERS_FIXTURE,
        );
      });
    });
  });

  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteStockLocation(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        StockLocationFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the stock location path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/stock-locations/${StockLocationFixtures.any.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchStockLocations, () => {
  describe.each<[string, StockLocationSearchCriteria, string]>([
    [
      'no name',
      { page: 2, pageSize: 20 },
      `/v1/stores/${STORE_ID_FIXTURE}/stock-locations?page=2&pageSize=20`,
    ],
    [
      'a name',
      { nameLike: 'home & away', page: 1, pageSize: 5 },
      `/v1/stores/${STORE_ID_FIXTURE}/stock-locations?nameLike=home+%26+away&page=1&pageSize=5`,
    ],
    [
      'ids and a name',
      {
        ids: [StockLocationFixtures.any.id, 'a&b'],
        nameLike: 'Home',
        page: 1,
        pageSize: 2,
      },
      `/v1/stores/${STORE_ID_FIXTURE}/stock-locations?ids=${StockLocationFixtures.any.id}&ids=a%26b&nameLike=Home&page=1&pageSize=2`,
    ],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: StockLocationSearchCriteria,
      expectedPath: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
            { isSuccess: true, value: StockLocationFixtures.anyPage },
          );

          result = await searchStockLocations(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            criteriaFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call getFromHttpApi() with the query and the bearer token', () => {
          expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            expectedPath,
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: StockLocationFixtures.anyPage,
          });
        });
      });
    },
  );
});

describe(updateStockLocation, () => {
  describe.each<[string, string, string, string]>([
    [
      'plain identifiers',
      STORE_ID_FIXTURE,
      StockLocationFixtures.any.id,
      `/v1/stores/${STORE_ID_FIXTURE}/stock-locations/${StockLocationFixtures.any.id}`,
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b',
      '/v1/stores/..%2Fusers/stock-locations/a%2Fb',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      stockLocationIdFixture: string,
      expectedPath: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce(
            { isSuccess: true, value: StockLocationFixtures.any },
          );

          result = await updateStockLocation(
            ACCESS_TOKEN_FIXTURE,
            storeIdFixture,
            stockLocationIdFixture,
            { name: StockLocationFixtures.any.name },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call patchToHttpApi() with the stock location path, the update and the bearer token', () => {
          expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            expectedPath,
            { name: StockLocationFixtures.any.name },
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: StockLocationFixtures.any,
          });
        });
      });
    },
  );
});

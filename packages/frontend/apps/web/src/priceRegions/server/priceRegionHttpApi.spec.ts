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

import { type PriceRegionCreation } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.ts';
import {
  createPriceRegion,
  deletePriceRegion,
  searchPriceRegions,
  updatePriceRegion,
} from './priceRegionHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const PRICE_REGION_CREATION_FIXTURE: PriceRegionCreation = {
  countryCodes: ['ES', 'FR'],
  currencyCode: PriceRegionFixtures.any.currencyCode,
  name: PriceRegionFixtures.any.name,
  pricesIncludeTax: true,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(createPriceRegion, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: PriceRegionFixtures.any,
      });

      result = await createPriceRegion(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        PRICE_REGION_CREATION_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the price regions path, the creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/price-regions`,
        PRICE_REGION_CREATION_FIXTURE,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: PriceRegionFixtures.any,
      });
    });
  });
});

describe(deletePriceRegion, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      beforeAll(async () => {
        arrangeWebEnvironment();
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        await deletePriceRegion(ACCESS_TOKEN_FIXTURE, '../users', 'a/b');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the encoded path', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/stores/..%2Fusers/price-regions/a%2Fb',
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

      result = await deletePriceRegion(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        PriceRegionFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the price region path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/price-regions/${PriceRegionFixtures.any.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchPriceRegions, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: PriceRegionFixtures.anyPage,
      });

      result = await searchPriceRegions(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        { page: 2, pageSize: 20 },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the query and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/price-regions?page=2&pageSize=20`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: PriceRegionFixtures.anyPage,
      });
    });
  });
});

describe(updatePriceRegion, () => {
  describe.each<[string, string, string, string]>([
    [
      'plain identifiers',
      STORE_ID_FIXTURE,
      PriceRegionFixtures.any.id,
      `/v1/stores/${STORE_ID_FIXTURE}/price-regions/${PriceRegionFixtures.any.id}`,
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b',
      '/v1/stores/..%2Fusers/price-regions/a%2Fb',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      priceRegionIdFixture: string,
      expectedPath: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce(
            { isSuccess: true, value: PriceRegionFixtures.any },
          );

          result = await updatePriceRegion(
            ACCESS_TOKEN_FIXTURE,
            storeIdFixture,
            priceRegionIdFixture,
            PRICE_REGION_CREATION_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call patchToHttpApi() with the price region path, the update and the bearer token', () => {
          expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            expectedPath,
            PRICE_REGION_CREATION_FIXTURE,
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: PriceRegionFixtures.any,
          });
        });
      });
    },
  );
});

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

import { type TaxClassCreation } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { type TaxSearchCriteria } from '../models/TaxSearchCriteria.ts';
import {
  createTaxClass,
  deleteTaxClass,
  searchTaxClasses,
  updateTaxClass,
} from './taxClassHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const TAX_CLASS_CREATION_FIXTURE: TaxClassCreation = {
  name: TaxClassFixtures.any.name,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(createTaxClass, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxClassFixtures.any,
      });

      result = await createTaxClass(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        TAX_CLASS_CREATION_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the tax classes path, the creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/tax-classes`,
        TAX_CLASS_CREATION_FIXTURE,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: TaxClassFixtures.any,
      });
    });
  });
});

describe(deleteTaxClass, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      beforeAll(async () => {
        arrangeWebEnvironment();
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        await deleteTaxClass(ACCESS_TOKEN_FIXTURE, '../users', 'a/b');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the encoded path', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/stores/..%2Fusers/tax-classes/a%2Fb',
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

      result = await deleteTaxClass(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        TaxClassFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the tax class path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/tax-classes/${TaxClassFixtures.any.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchTaxClasses, () => {
  describe.each<[string, TaxSearchCriteria, string]>([
    ['no name', { page: 2, pageSize: 20 }, 'page=2&pageSize=20'],
    [
      'two ids',
      { ids: ['a', 'b'], page: 1, pageSize: 20 },
      'ids=a&ids=b&page=1&pageSize=20',
    ],
    [
      'a name with reserved characters',
      { nameLike: 'a&b', page: 1, pageSize: 20 },
      'nameLike=a%26b&page=1&pageSize=20',
    ],
  ])(
    'having %s',
    (_: string, criteriaFixture: TaxSearchCriteria, expectedQuery: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
            { isSuccess: true, value: TaxClassFixtures.anyPage },
          );

          result = await searchTaxClasses(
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
            `/v1/stores/${STORE_ID_FIXTURE}/tax-classes?${expectedQuery}`,
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: TaxClassFixtures.anyPage,
          });
        });
      });
    },
  );
});

describe(updateTaxClass, () => {
  describe.each<[string, string, string, string]>([
    [
      'plain identifiers',
      STORE_ID_FIXTURE,
      TaxClassFixtures.any.id,
      `/v1/stores/${STORE_ID_FIXTURE}/tax-classes/${TaxClassFixtures.any.id}`,
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b',
      '/v1/stores/..%2Fusers/tax-classes/a%2Fb',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      taxClassIdFixture: string,
      expectedPath: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce(
            { isSuccess: true, value: TaxClassFixtures.any },
          );

          result = await updateTaxClass(
            ACCESS_TOKEN_FIXTURE,
            storeIdFixture,
            taxClassIdFixture,
            TAX_CLASS_CREATION_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call patchToHttpApi() with the tax class path, the update and the bearer token', () => {
          expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            expectedPath,
            TAX_CLASS_CREATION_FIXTURE,
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: TaxClassFixtures.any,
          });
        });
      });
    },
  );
});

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
vitest.mock(import('../../http/api/postToHttpApi.ts'), () => ({
  postToHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/putToHttpApi.ts'), () => ({
  putToHttpApi: vitest.fn(),
}));

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { putToHttpApi } from '../../http/api/putToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import {
  addStoreManager,
  createStore,
  deleteStore,
  findStore,
  listStoreManagers,
  removeStoreManager,
  searchStores,
} from './storeHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;
const USER_ID_FIXTURE: string = UserFixtures.any.id;

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(addStoreManager, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (putToHttpApi as Mock<typeof putToHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      result = await addStoreManager(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        USER_ID_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call putToHttpApi() with the manager path and the bearer token', () => {
      expect(putToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/managers/${USER_ID_FIXTURE}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(createStore, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreFixtures.any,
      });

      result = await createStore(ACCESS_TOKEN_FIXTURE, {
        name: StoreFixtures.any.name,
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the store creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/stores',
        { name: StoreFixtures.any.name },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StoreFixtures.any,
      });
    });
  });
});

describe(deleteStore, () => {
  describe('having a store id with reserved characters', () => {
    describe('when called', () => {
      beforeAll(async () => {
        arrangeWebEnvironment();
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        await deleteStore(ACCESS_TOKEN_FIXTURE, '../users');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the encoded store path', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/stores/..%2Fusers',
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

      result = await deleteStore(ACCESS_TOKEN_FIXTURE, STORE_ID_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the store path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(findStore, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreFixtures.any,
      });

      result = await findStore(ACCESS_TOKEN_FIXTURE, STORE_ID_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the store path and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StoreFixtures.any,
      });
    });
  });
});

describe(listStoreManagers, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreFixtures.anyManagerList,
      });

      result = await listStoreManagers(ACCESS_TOKEN_FIXTURE, STORE_ID_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the managers path and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/managers`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StoreFixtures.anyManagerList,
      });
    });
  });
});

describe(removeStoreManager, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await removeStoreManager(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        USER_ID_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the manager path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/managers/${USER_ID_FIXTURE}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchStores, () => {
  describe.each<[string, Parameters<typeof searchStores>[1], string]>([
    ['a page', { page: 2, pageSize: 20 }, '/v1/stores?page=2&pageSize=20'],
    [
      'a page and a name',
      { nameLike: 'Market & co', page: 1, pageSize: 5 },
      '/v1/stores?nameLike=Market+%26+co&page=1&pageSize=5',
    ],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: Parameters<typeof searchStores>[1],
      expectedPath: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
            {
              isSuccess: true,
              value: StoreFixtures.anyPage,
            },
          );

          result = await searchStores(ACCESS_TOKEN_FIXTURE, criteriaFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call getFromHttpApi() with the search query and the bearer token', () => {
          expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            expectedPath,
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the HttpApiResult', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: StoreFixtures.anyPage,
          });
        });
      });
    },
  );
});

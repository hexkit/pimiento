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
vitest.mock(import('../../http/api/getFromHttpApi.ts'), () => ({
  getFromHttpApi: vitest.fn(),
}));

import { type UserPage } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { searchUsersByEmail, searchUsersByIds } from './userSearchHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const USER_PAGE_RESULT_FIXTURE: HttpApiResult<UserPage> = {
  isSuccess: true,
  value: { items: [UserFixtures.any], page: 1, pageSize: 10 },
};

function arrangeHttpApi(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
  (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
    USER_PAGE_RESULT_FIXTURE,
  );
}

describe(searchUsersByEmail, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeHttpApi();

      result = await searchUsersByEmail(ACCESS_TOKEN_FIXTURE, 'shop+per', 10);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the encoded email query and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        '/v1/users?emailLike=shop%2Bper&pageSize=10',
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(USER_PAGE_RESULT_FIXTURE);
    });
  });
});

describe(searchUsersByIds, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeHttpApi();

      result = await searchUsersByIds(ACCESS_TOKEN_FIXTURE, [
        UserFixtures.any.id,
        UserFixtures.withRolesAdmin.id,
      ]);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with one ids parameter per id, a page size of their count and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/users?ids=${UserFixtures.any.id}&ids=${UserFixtures.withRolesAdmin.id}&pageSize=2`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(USER_PAGE_RESULT_FIXTURE);
    });
  });
});

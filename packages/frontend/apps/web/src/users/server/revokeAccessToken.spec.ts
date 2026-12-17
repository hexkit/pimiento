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

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { revokeAccessToken } from './revokeAccessToken.ts';

describe(revokeAccessToken, () => {
  describe('having an access token', () => {
    let accessTokenFixture: string;

    beforeAll(() => {
      accessTokenFixture = SessionFixtures.any.accessToken;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          readWebEnvironment as Mock<typeof readWebEnvironment>
        ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        result = await revokeAccessToken(accessTokenFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the server-side API URL and the bearer token', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/authentications/current',
          { authorization: `Bearer ${accessTokenFixture}` },
        );
      });

      it('should return the HttpApiResult', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
      });
    });
  });
});

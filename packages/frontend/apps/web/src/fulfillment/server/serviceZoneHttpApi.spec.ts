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

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { type ServiceZoneSearchCriteria } from '../models/ServiceZoneSearchCriteria.ts';
import {
  createServiceZone,
  deleteServiceZone,
  searchServiceZones,
} from './serviceZoneHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;
const FULFILLMENT_SET_ID_FIXTURE: string = FulfillmentSetFixtures.any.id;
const SERVICE_ZONES_PATH_FIXTURE: string = `/v1/stores/${STORE_ID_FIXTURE}/fulfillment-sets/${FULFILLMENT_SET_ID_FIXTURE}/service-zones`;

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(createServiceZone, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ServiceZoneFixtures.any,
      });

      result = await createServiceZone(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        FULFILLMENT_SET_ID_FIXTURE,
        { name: ServiceZoneFixtures.any.name },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the service zones path, the creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        SERVICE_ZONES_PATH_FIXTURE,
        { name: ServiceZoneFixtures.any.name },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ServiceZoneFixtures.any,
      });
    });
  });
});

describe(deleteServiceZone, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      beforeAll(async () => {
        arrangeWebEnvironment();
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        await deleteServiceZone(ACCESS_TOKEN_FIXTURE, '../users', 'a/b', 'c?d');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the encoded path', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/stores/..%2Fusers/fulfillment-sets/a%2Fb/service-zones/c%3Fd',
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

      result = await deleteServiceZone(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        FULFILLMENT_SET_ID_FIXTURE,
        ServiceZoneFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the service zone path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `${SERVICE_ZONES_PATH_FIXTURE}/${ServiceZoneFixtures.any.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchServiceZones, () => {
  describe.each<[string, ServiceZoneSearchCriteria, string]>([
    [
      'no ids',
      { page: 2, pageSize: 20 },
      `${SERVICE_ZONES_PATH_FIXTURE}?page=2&pageSize=20`,
    ],
    [
      'ids',
      { ids: [ServiceZoneFixtures.any.id, 'a&b'], page: 1, pageSize: 2 },
      `${SERVICE_ZONES_PATH_FIXTURE}?ids=${ServiceZoneFixtures.any.id}&ids=a%26b&page=1&pageSize=2`,
    ],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: ServiceZoneSearchCriteria,
      expectedPath: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeWebEnvironment();
          (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
            { isSuccess: true, value: ServiceZoneFixtures.anyPage },
          );

          result = await searchServiceZones(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            FULFILLMENT_SET_ID_FIXTURE,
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
            value: ServiceZoneFixtures.anyPage,
          });
        });
      });
    },
  );
});

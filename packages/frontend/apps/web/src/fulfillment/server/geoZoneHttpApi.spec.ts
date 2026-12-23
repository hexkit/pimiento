import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type GeoZoneAddition, type GeoZoneList } from '@pimiento/backend-http';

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
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import {
  addGeoZones,
  deleteGeoZone,
  searchGeoZones,
} from './geoZoneHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const PATH_FIXTURE: ServiceZonePath = ServiceZoneFixtures.anyPath;
const GEO_ZONES_PATH_FIXTURE: string = `/v1/stores/${PATH_FIXTURE.storeId}/fulfillment-sets/${PATH_FIXTURE.fulfillmentSetId}/service-zones/${PATH_FIXTURE.serviceZoneId}/geo-zones`;

function arrangeWebEnvironment(): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
}

describe(addGeoZones, () => {
  describe('when called', () => {
    let additionFixture: GeoZoneAddition;
    let listFixture: GeoZoneList;

    let result: unknown;

    beforeAll(async () => {
      additionFixture = {
        geoZones: [
          {
            countryCode: GeoZoneFixtures.withTypeCountry.countryCode,
            type: 'country',
          },
        ],
      };
      listFixture = { geoZones: [GeoZoneFixtures.withTypeCountry] };

      arrangeWebEnvironment();
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: listFixture,
      });

      result = await addGeoZones(
        ACCESS_TOKEN_FIXTURE,
        PATH_FIXTURE,
        additionFixture,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the geo zones path, the addition and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        GEO_ZONES_PATH_FIXTURE,
        additionFixture,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({ isSuccess: true, value: listFixture });
    });
  });
});

describe(deleteGeoZone, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      beforeAll(async () => {
        arrangeWebEnvironment();
        (
          deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

        await deleteGeoZone(
          ACCESS_TOKEN_FIXTURE,
          {
            fulfillmentSetId: 'a/b',
            serviceZoneId: 'c?d',
            storeId: '../users',
          },
          'e#f',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteFromHttpApi() with the encoded path', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          '/v1/stores/..%2Fusers/fulfillment-sets/a%2Fb/service-zones/c%3Fd/geo-zones/e%23f',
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

      result = await deleteGeoZone(
        ACCESS_TOKEN_FIXTURE,
        PATH_FIXTURE,
        GeoZoneFixtures.withTypeCountry.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the geo zone path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `${GEO_ZONES_PATH_FIXTURE}/${GeoZoneFixtures.withTypeCountry.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchGeoZones, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeWebEnvironment();
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: GeoZoneFixtures.anyPage,
      });

      result = await searchGeoZones(ACCESS_TOKEN_FIXTURE, PATH_FIXTURE, {
        page: 2,
        pageSize: 20,
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the query and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `${GEO_ZONES_PATH_FIXTURE}?page=2&pageSize=20`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: GeoZoneFixtures.anyPage,
      });
    });
  });
});

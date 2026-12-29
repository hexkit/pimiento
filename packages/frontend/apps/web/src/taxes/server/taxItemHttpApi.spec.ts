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
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import {
  createTaxItem,
  deleteTaxItem,
  searchTaxItems,
  updateTaxItem,
} from './taxItemHttpApi.ts';

const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${SessionFixtures.any.accessToken}`,
};

describe(createTaxItem, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await createTaxItem(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxRequirement',
        { name: 'VAT number', scope: 'order' },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the path and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/tax-requirements`,
        { name: 'VAT number', scope: 'order' },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

describe(deleteTaxItem, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteTaxItem(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        TaxZoneFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/tax-zones/${TaxZoneFixtures.any.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

describe(searchTaxItems, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await searchTaxItems(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'tax',
        { nameLike: 'vat', page: 1, pageSize: 5 },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the path and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/taxes?nameLike=vat&page=1&pageSize=5`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

describe(updateTaxItem, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await updateTaxItem(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        TaxZoneFixtures.any.id,
        { name: 'Spain' },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call patchToHttpApi() with the path and the bearer token', () => {
      expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/tax-zones/${TaxZoneFixtures.any.id}`,
        { name: 'Spain' },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

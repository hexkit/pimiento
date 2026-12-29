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

import { type TaxRuleCreation } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import {
  createTaxRule,
  deleteTaxRule,
  searchTaxRules,
  updateTaxRule,
} from './taxRuleHttpApi.ts';

const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${SessionFixtures.any.accessToken}`,
};
const TAX_RULE_CREATION_FIXTURE: TaxRuleCreation = {
  name: 'Everything else',
  rank: 10,
  treatment: { type: 'follow-items' },
};

describe(createTaxRule, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await createTaxRule(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
        TAX_RULE_CREATION_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the path and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/taxes/${TaxFixtures.any.id}/tax-rules`,
        TAX_RULE_CREATION_FIXTURE,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

describe(deleteTaxRule, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteTaxRule(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
        TaxRuleFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/taxes/${TaxFixtures.any.id}/tax-rules/${TaxRuleFixtures.any.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

describe(searchTaxRules, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await searchTaxRules(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
        { page: 1, pageSize: 50 },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the path and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/taxes/${TaxFixtures.any.id}/tax-rules?page=1&pageSize=50`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

describe(updateTaxRule, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await updateTaxRule(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
        TaxRuleFixtures.any.id,
        { rank: 20 },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call patchToHttpApi() with the path and the bearer token', () => {
      expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/taxes/${TaxFixtures.any.id}/tax-rules/${TaxRuleFixtures.any.id}`,
        { rank: 20 },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});

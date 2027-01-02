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

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StoreCountryFixtures } from '../fixtures/StoreCountryFixtures.ts';
import { listStoreCountries } from './listStoreCountries.ts';

describe(listStoreCountries, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: {
          hasNextPage: false,
          items: StoreCountryFixtures.anyList,
          page: 1,
          pageSize: 50,
        },
      });

      result = await listStoreCountries(StoreFixtures.any.id);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should read the countries of the store without an access token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${StoreFixtures.any.id}/countries?page=1&pageSize=50`,
      );
    });

    it('should return every country', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StoreCountryFixtures.anyList,
      });
    });
  });
});

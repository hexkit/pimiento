import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  notFound: vitest.fn<() => never>(() => {
    throw new Error('not found');
  }),
}));
vitest.mock(
  import('../../../environment/server/readWebEnvironment.ts'),
  () => ({
    readWebEnvironment: vitest.fn(),
  }),
);
vitest.mock(import('../../../productSearch/api/productSearchApi.ts'), () => ({
  searchPublishedProducts: vitest.fn(),
}));
vitest.mock(
  import('../../../productSearch/components/SearchOverview.tsx'),
  () => ({
    SearchOverview: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { type ProductSearchResultPage } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { HttpApiResultFixtures } from '../../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../../http/models/HttpApiResult.ts';
import { searchPublishedProducts } from '../../../productSearch/api/productSearchApi.ts';
import { SearchOverview } from '../../../productSearch/components/SearchOverview.tsx';
import { SearchFixtures } from '../../../productSearch/fixtures/SearchFixtures.ts';
import { StoreFixtures } from '../../../stores/fixtures/StoreFixtures.ts';
import SearchPage from './page.tsx';

function mockResult(result: HttpApiResult<ProductSearchResultPage>): void {
  (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValueOnce(
    WebEnvironmentFixtures.any,
  );
  (
    searchPublishedProducts as Mock<typeof searchPublishedProducts>
  ).mockResolvedValueOnce(result);
}

describe(SearchPage, () => {
  describe.each<[string, HttpApiResult<ProductSearchResultPage>]>([
    ['a page', { isSuccess: true, value: SearchFixtures.anyPage }],
    ['a failure', HttpApiResultFixtures.anyFailure],
  ])(
    'when called, and searchPublishedProducts() resolves %s',
    (_: string, resultFixture: HttpApiResult<ProductSearchResultPage>) => {
      let result: unknown;

      beforeAll(async () => {
        mockResult(resultFixture);

        result = await SearchPage({
          params: Promise.resolve({}),
          searchParams: Promise.resolve({
            q: 'shirt',
            store: StoreFixtures.any.id,
          }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should search from the storefront server', () => {
        expect(searchPublishedProducts).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          {
            page: 1,
            pageSize: 24,
            sort: { kind: 'relevance' },
            text: 'shirt',
          },
          StoreFixtures.any.id,
        );
      });

      it('should render SearchOverview with the criteria and the result', () => {
        expect(result).toStrictEqual(
          <SearchOverview
            criteria={{
              ...SearchFixtures.anyCriteria,
              storeId: StoreFixtures.any.id,
              text: 'shirt',
            }}
            result={resultFixture}
          />,
        );
      });
    },
  );

  describe('when called, and searchPublishedProducts() resolves a store-not-found failure', () => {
    let thrown: unknown;

    beforeAll(async () => {
      mockResult(HttpApiResultFixtures.withCodeStoreNotFound);

      try {
        await SearchPage({
          params: Promise.resolve({}),
          searchParams: Promise.resolve({ store: 'unknown' }),
        });
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should answer not found', () => {
      expect(thrown).toStrictEqual(new Error('not found'));
    });
  });
});

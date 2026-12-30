import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../products/server/getProductCategoryAdministration.ts'),
  () => ({
    getProductCategoryAdministration: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../products/components/ProductCategoryDirectory.tsx'),
  () => ({
    ProductCategoryDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ProductCategoryDirectory } from '../../../../../../../products/components/ProductCategoryDirectory.tsx';
import { ProductCategoryFixtures } from '../../../../../../../products/fixtures/ProductCategoryFixtures.ts';
import { type ProductCategoryAdministration } from '../../../../../../../products/models/ProductCategoryAdministration.ts';
import { type ProductCategoryListFilter } from '../../../../../../../products/models/ProductCategoryListFilter.ts';
import { getProductCategoryAdministration } from '../../../../../../../products/server/getProductCategoryAdministration.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';
import { TaxClassFixtures } from '../../../../../../../taxes/fixtures/TaxClassFixtures.ts';
import AdminStoreProductCategoriesPage from './page.tsx';

const ADMINISTRATION_FIXTURE: ProductCategoryAdministration = {
  categoryPage: ProductCategoryFixtures.anyPage,
  taxClasses: [TaxClassFixtures.any],
};

describe(AdminStoreProductCategoriesPage, () => {
  describe.each<
    [
      string,
      Record<string, string | string[]>,
      number,
      ProductCategoryListFilter,
    ]
  >([
    [
      'no parameters',
      {},
      1,
      { parentCategoryId: undefined, searchText: undefined },
    ],
    [
      'a page and a short search',
      { page: '2', search: ' TV ' },
      2,
      { parentCategoryId: undefined, searchText: 'TV' },
    ],
    [
      'a parent category',
      { parent: 'parent-id' },
      1,
      { parentCategoryId: 'parent-id', searchText: undefined },
    ],
  ])(
    'having %s',
    (
      _: string,
      searchParamsFixture: Record<string, string | string[]>,
      expectedPage: number,
      expectedFilter: ProductCategoryListFilter,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          (
            runWithSessionToken as Mock<typeof runWithSessionToken>
          ).mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          );
          (
            getProductCategoryAdministration as Mock<
              typeof getProductCategoryAdministration
            >
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: ADMINISTRATION_FIXTURE,
          });
          (
            readStoreAdministrationResult as Mock<
              typeof readStoreAdministrationResult
            >
          ).mockReturnValueOnce(ADMINISTRATION_FIXTURE);

          result = await AdminStoreProductCategoriesPage({
            params: Promise.resolve({ storeId: StoreFixtures.any.id }),
            searchParams: Promise.resolve(searchParamsFixture),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call getProductCategoryAdministration() with the session token', () => {
          expect(
            getProductCategoryAdministration,
          ).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            StoreFixtures.any.id,
            expectedPage,
            expectedFilter,
          );
        });

        it('should call readStoreAdministrationResult() with the result', () => {
          expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith(
            {
              isSuccess: true,
              value: ADMINISTRATION_FIXTURE,
            },
          );
        });

        it('should render ProductCategoryDirectory', () => {
          expect(result).toStrictEqual(
            <ProductCategoryDirectory
              administration={ADMINISTRATION_FIXTURE}
              filter={expectedFilter}
              storeId={StoreFixtures.any.id}
            />,
          );
        });
      });
    },
  );
});

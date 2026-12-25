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
  import('../../../../../../../products/server/listProductCategories.ts'),
  () => ({
    listProductCategories: vitest.fn(),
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
import { listProductCategories } from '../../../../../../../products/server/listProductCategories.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreProductCategoriesPage from './page.tsx';

describe(AdminStoreProductCategoriesPage, () => {
  describe('having a store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          listProductCategories as Mock<typeof listProductCategories>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: [ProductCategoryFixtures.any],
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce([ProductCategoryFixtures.any]);

        result = await AdminStoreProductCategoriesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({}),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call listProductCategories() with the session token', () => {
        expect(listProductCategories).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: [ProductCategoryFixtures.any],
        });
      });

      it('should render ProductCategoryDirectory', () => {
        expect(result).toStrictEqual(
          <ProductCategoryDirectory
            categories={[ProductCategoryFixtures.any]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });
    });
  });
});

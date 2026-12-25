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
  import('../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../products/server/productHttpApi.ts'),
  () => ({
    searchProducts: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../products/components/ProductDirectory.tsx'),
  () => ({
    ProductDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ProductDirectory } from '../../../../../../products/components/ProductDirectory.tsx';
import { ProductFixtures } from '../../../../../../products/fixtures/ProductFixtures.ts';
import { searchProducts } from '../../../../../../products/server/productHttpApi.ts';
import { SessionFixtures } from '../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreProductsPage from './page.tsx';

describe(AdminStoreProductsPage, () => {
  describe('having a page and a status', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (searchProducts as Mock<typeof searchProducts>).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(ProductFixtures.anyPage);

        result = await AdminStoreProductsPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ page: '2', status: 'draft' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProducts() with the session token', () => {
        expect(searchProducts).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 2, pageSize: 20, statuses: ['draft'] },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: ProductFixtures.anyPage,
        });
      });

      it('should render ProductDirectory', () => {
        expect(result).toStrictEqual(
          <ProductDirectory
            productPage={ProductFixtures.anyPage}
            status="draft"
            storeId={StoreFixtures.any.id}
          />,
        );
      });
    });
  });

  describe('having an unknown status', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (searchProducts as Mock<typeof searchProducts>).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(ProductFixtures.anyPage);

        result = await AdminStoreProductsPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ status: 'sold' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProducts() with the session token', () => {
        expect(searchProducts).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 1, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: ProductFixtures.anyPage,
        });
      });

      it('should render ProductDirectory', () => {
        expect(result).toStrictEqual(
          <ProductDirectory
            productPage={ProductFixtures.anyPage}
            status={undefined}
            storeId={StoreFixtures.any.id}
          />,
        );
      });
    });
  });
});

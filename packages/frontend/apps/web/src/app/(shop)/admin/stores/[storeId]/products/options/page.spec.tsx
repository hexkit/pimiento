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
  import('../../../../../../../products/server/productOptionHttpApi.ts'),
  () => ({
    searchProductOptions: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../products/components/ProductOptionDirectory.tsx'),
  () => ({
    ProductOptionDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ProductOptionDirectory } from '../../../../../../../products/components/ProductOptionDirectory.tsx';
import { ProductOptionFixtures } from '../../../../../../../products/fixtures/ProductOptionFixtures.ts';
import { searchProductOptions } from '../../../../../../../products/server/productOptionHttpApi.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreProductOptionsPage from './page.tsx';

describe(AdminStoreProductOptionsPage, () => {
  describe('having a page', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          searchProductOptions as Mock<typeof searchProductOptions>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductOptionFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(ProductOptionFixtures.anyPage);

        result = await AdminStoreProductOptionsPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ page: '2' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProductOptions() with the session token', () => {
        expect(searchProductOptions).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 2, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: ProductOptionFixtures.anyPage,
        });
      });

      it('should render ProductOptionDirectory', () => {
        expect(result).toStrictEqual(
          <ProductOptionDirectory
            productOptionPage={ProductOptionFixtures.anyPage}
            storeId={StoreFixtures.any.id}
          />,
        );
      });
    });
  });
});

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
  import('../../../../../../../products/server/productTermHttpApi.ts'),
  () => ({
    searchProductTerms: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../products/components/ProductTermDirectory.tsx'),
  () => ({
    ProductTermDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ProductTermDirectory } from '../../../../../../../products/components/ProductTermDirectory.tsx';
import { ProductTermFixtures } from '../../../../../../../products/fixtures/ProductTermFixtures.ts';
import { searchProductTerms } from '../../../../../../../products/server/productTermHttpApi.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreProductTypesPage from './page.tsx';

describe(AdminStoreProductTypesPage, () => {
  describe('having a page and a search', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          searchProductTerms as Mock<typeof searchProductTerms>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductTermFixtures.anyTagPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(ProductTermFixtures.anyTagPage);

        result = await AdminStoreProductTypesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ page: '2', valueLike: ' win ' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProductTerms() with the session token', () => {
        expect(searchProductTerms).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          'type',
          { page: 2, pageSize: 20, valueLike: 'win' },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: ProductTermFixtures.anyTagPage,
        });
      });

      it('should render ProductTermDirectory', () => {
        expect(result).toStrictEqual(
          <ProductTermDirectory
            kind="type"
            productTermPage={ProductTermFixtures.anyTagPage}
            storeId={StoreFixtures.any.id}
            valueLike="win"
          />,
        );
      });
    });
  });

  describe('having a search that is too short', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          searchProductTerms as Mock<typeof searchProductTerms>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductTermFixtures.anyTagPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(ProductTermFixtures.anyTagPage);

        result = await AdminStoreProductTypesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ valueLike: 'wi' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProductTerms() with the session token', () => {
        expect(searchProductTerms).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          'type',
          { page: 1, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: ProductTermFixtures.anyTagPage,
        });
      });

      it('should render ProductTermDirectory', () => {
        expect(result).toStrictEqual(
          <ProductTermDirectory
            kind="type"
            productTermPage={ProductTermFixtures.anyTagPage}
            storeId={StoreFixtures.any.id}
            valueLike={undefined}
          />,
        );
      });
    });
  });

  describe('having several searches', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          searchProductTerms as Mock<typeof searchProductTerms>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductTermFixtures.anyTagPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(ProductTermFixtures.anyTagPage);

        result = await AdminStoreProductTypesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ valueLike: ['win', 'sum'] }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProductTerms() with the session token', () => {
        expect(searchProductTerms).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          'type',
          { page: 1, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: ProductTermFixtures.anyTagPage,
        });
      });

      it('should render ProductTermDirectory', () => {
        expect(result).toStrictEqual(
          <ProductTermDirectory
            kind="type"
            productTermPage={ProductTermFixtures.anyTagPage}
            storeId={StoreFixtures.any.id}
            valueLike={undefined}
          />,
        );
      });
    });
  });
});

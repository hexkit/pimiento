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
  import('../../../../../../../products/server/getProductAdministration.ts'),
  () => ({
    getProductAdministration: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../products/server/readProductAdministrationResult.ts'),
  () => ({
    readProductAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../products/components/ProductOverview.tsx'),
  () => ({
    ProductOverview: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ProductOverview } from '../../../../../../../products/components/ProductOverview.tsx';
import { ProductAdministrationFixtures } from '../../../../../../../products/fixtures/ProductAdministrationFixtures.ts';
import { getProductAdministration } from '../../../../../../../products/server/getProductAdministration.ts';
import { readProductAdministrationResult } from '../../../../../../../products/server/readProductAdministrationResult.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import AdminProductPage from './page.tsx';

describe(AdminProductPage, () => {
  describe('having a page of categories and one of variants', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          getProductAdministration as Mock<typeof getProductAdministration>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductAdministrationFixtures.any,
        });
        (
          readProductAdministrationResult as Mock<
            typeof readProductAdministrationResult
          >
        ).mockReturnValueOnce(ProductAdministrationFixtures.any);

        result = await AdminProductPage({
          params: Promise.resolve({
            productId: ProductAdministrationFixtures.any.product.id,
            storeId: ProductAdministrationFixtures.any.product.storeId,
          }),
          searchParams: Promise.resolve({ categoryPage: '3', page: '2' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call getProductAdministration() with the session token', () => {
        expect(getProductAdministration).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ProductAdministrationFixtures.any.product.storeId,
          ProductAdministrationFixtures.any.product.id,
          { categoryPage: 3, tagPage: 1, variantPage: 2 },
        );
      });

      it('should call readProductAdministrationResult() with the result', () => {
        expect(readProductAdministrationResult).toHaveBeenCalledExactlyOnceWith(
          {
            isSuccess: true,
            value: ProductAdministrationFixtures.any,
          },
        );
      });

      it('should render ProductOverview', () => {
        expect(result).toStrictEqual(
          <ProductOverview
            administration={ProductAdministrationFixtures.any}
          />,
        );
      });
    });
  });
});

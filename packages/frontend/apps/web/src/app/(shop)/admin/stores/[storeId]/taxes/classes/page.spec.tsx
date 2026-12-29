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
  import('../../../../../../../taxes/server/taxClassHttpApi.ts'),
  () => ({
    searchTaxClasses: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../taxes/components/TaxClassDirectory.tsx'),
  () => ({
    TaxClassDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';
import { TaxClassDirectory } from '../../../../../../../taxes/components/TaxClassDirectory.tsx';
import { TaxClassFixtures } from '../../../../../../../taxes/fixtures/TaxClassFixtures.ts';
import { searchTaxClasses } from '../../../../../../../taxes/server/taxClassHttpApi.ts';
import AdminStoreTaxClassesPage from './page.tsx';

describe(AdminStoreTaxClassesPage, () => {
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
          searchTaxClasses as Mock<typeof searchTaxClasses>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(TaxClassFixtures.anyPage);

        result = await AdminStoreTaxClassesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ nameLike: ' boo ', page: '2' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchTaxClasses() with the session token', () => {
        expect(searchTaxClasses).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { nameLike: 'boo', page: 2, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        });
      });

      it('should render TaxClassDirectory', () => {
        expect(result).toStrictEqual(
          <TaxClassDirectory
            taxClassPage={TaxClassFixtures.anyPage}
            storeId={StoreFixtures.any.id}
            nameLike="boo"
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
          searchTaxClasses as Mock<typeof searchTaxClasses>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(TaxClassFixtures.anyPage);

        result = await AdminStoreTaxClassesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ nameLike: 'bo' }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchTaxClasses() with the session token', () => {
        expect(searchTaxClasses).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 1, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        });
      });

      it('should render TaxClassDirectory', () => {
        expect(result).toStrictEqual(
          <TaxClassDirectory
            taxClassPage={TaxClassFixtures.anyPage}
            storeId={StoreFixtures.any.id}
            nameLike={undefined}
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
          searchTaxClasses as Mock<typeof searchTaxClasses>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        });
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(TaxClassFixtures.anyPage);

        result = await AdminStoreTaxClassesPage({
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
          searchParams: Promise.resolve({ nameLike: ['boo', 'clo'] }),
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchTaxClasses() with the session token', () => {
        expect(searchTaxClasses).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 1, pageSize: 20 },
        );
      });

      it('should call readStoreAdministrationResult() with the result', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        });
      });

      it('should render TaxClassDirectory', () => {
        expect(result).toStrictEqual(
          <TaxClassDirectory
            taxClassPage={TaxClassFixtures.anyPage}
            storeId={StoreFixtures.any.id}
            nameLike={undefined}
          />,
        );
      });
    });
  });
});

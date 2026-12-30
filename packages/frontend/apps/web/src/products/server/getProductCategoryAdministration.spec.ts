import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../taxes/server/listTaxClasses.ts'), () => ({
  listTaxClasses: vitest.fn(),
}));
vitest.mock(import('./productCategoryHttpApi.ts'), () => ({
  searchProductCategories: vitest.fn(),
}));

import { type TaxClass } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { listTaxClasses } from '../../taxes/server/listTaxClasses.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { getProductCategoryAdministration } from './getProductCategoryAdministration.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';

describe(getProductCategoryAdministration, () => {
  describe.each<[string, HttpApiResult<TaxClass[]>, unknown]>([
    [
      'the tax classes',
      { isSuccess: true, value: [TaxClassFixtures.any] },
      {
        isSuccess: true,
        value: {
          categoryPage: ProductCategoryFixtures.anyPage,
          taxClasses: [TaxClassFixtures.any],
        },
      },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and listTaxClasses() resolves %s',
    (
      _: string,
      taxClassesResultFixture: HttpApiResult<TaxClass[]>,
      expected: unknown,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          searchProductCategories as Mock<typeof searchProductCategories>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductCategoryFixtures.anyPage,
        });
        (listTaxClasses as Mock<typeof listTaxClasses>).mockResolvedValueOnce(
          taxClassesResultFixture,
        );

        result = await getProductCategoryAdministration(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          3,
          { parentCategoryId: 'parent-id', searchText: 'TV' },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should read a page of the categories and the tax classes of the store', () => {
        expect(searchProductCategories).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          {
            name: 'TV',
            page: 3,
            pageSize: 20,
            parentCategoryIds: ['parent-id'],
          },
        );
        expect(listTaxClasses).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );

  describe('having no filter', () => {
    describe('when called', () => {
      beforeAll(async () => {
        (
          searchProductCategories as Mock<typeof searchProductCategories>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: ProductCategoryFixtures.anyPage,
        });
        (listTaxClasses as Mock<typeof listTaxClasses>).mockResolvedValueOnce({
          isSuccess: true,
          value: [],
        });

        await getProductCategoryAdministration(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          1,
          { parentCategoryId: undefined, searchText: undefined },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should read a page of every category', () => {
        expect(searchProductCategories).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          { page: 1, pageSize: 20 },
        );
      });
    });
  });
});

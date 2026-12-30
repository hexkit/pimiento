import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../currencies/server/currencyHttpApi.ts'), () => ({
  listCurrencies: vitest.fn(),
}));
vitest.mock(
  import('../../fulfillment/server/shippingProfileHttpApi.ts'),
  () => ({
    searchShippingProfiles: vitest.fn(),
  }),
);
vitest.mock(import('./findProduct.ts'), () => ({
  findProduct: vitest.fn(),
}));
vitest.mock(import('./findTaxClassCategoryOfProduct.ts'), () => ({
  findTaxClassCategoryOfProduct: vitest.fn(),
}));
vitest.mock(import('./findTaxClassOfProduct.ts'), () => ({
  findTaxClassOfProduct: vitest.fn(),
}));
vitest.mock(import('./listOptionsOfProduct.ts'), () => ({
  listOptionsOfProduct: vitest.fn(),
}));
vitest.mock(import('./productOptionHttpApi.ts'), () => ({
  searchProductOptions: vitest.fn(),
}));
vitest.mock(import('./productTermHttpApi.ts'), () => ({
  searchProductTerms: vitest.fn(),
}));
vitest.mock(import('./productVariantHttpApi.ts'), () => ({
  searchProductVariants: vitest.fn(),
}));
vitest.mock(import('./searchProductRelations.ts'), () => ({
  searchProductRelations: vitest.fn(),
}));

import { listCurrencies } from '../../currencies/server/currencyHttpApi.ts';
import { ShippingProfileFixtures } from '../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { searchShippingProfiles } from '../../fulfillment/server/shippingProfileHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { ProductAdministrationFixtures } from '../fixtures/ProductAdministrationFixtures.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { type ProductAdministration } from '../models/ProductAdministration.ts';
import { findProduct } from './findProduct.ts';
import { findTaxClassCategoryOfProduct } from './findTaxClassCategoryOfProduct.ts';
import { findTaxClassOfProduct } from './findTaxClassOfProduct.ts';
import { getProductAdministration } from './getProductAdministration.ts';
import { listOptionsOfProduct } from './listOptionsOfProduct.ts';
import { searchProductOptions } from './productOptionHttpApi.ts';
import { searchProductTerms } from './productTermHttpApi.ts';
import { searchProductVariants } from './productVariantHttpApi.ts';
import { searchProductRelations } from './searchProductRelations.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const ADMINISTRATION_FIXTURE: ProductAdministration =
  ProductAdministrationFixtures.any;

function arrangeEveryRead(): void {
  (findProduct as Mock<typeof findProduct>).mockResolvedValueOnce({
    isSuccess: true,
    value: ADMINISTRATION_FIXTURE.product,
  });
  (
    searchProductRelations as Mock<typeof searchProductRelations>
  ).mockImplementation(
    async (_accessToken: string, _storeId: string, kind) => ({
      isSuccess: true,
      value:
        kind === 'category'
          ? ADMINISTRATION_FIXTURE.categoryPage
          : ADMINISTRATION_FIXTURE.tagPage,
    }),
  );
  (listCurrencies as Mock<typeof listCurrencies>).mockResolvedValueOnce({
    isSuccess: true,
    value: { currencies: [...ADMINISTRATION_FIXTURE.currencies] },
  });
  (
    listOptionsOfProduct as Mock<typeof listOptionsOfProduct>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: [...ADMINISTRATION_FIXTURE.productOptions],
  });
  (
    searchProductOptions as Mock<typeof searchProductOptions>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: {
      items: [...ADMINISTRATION_FIXTURE.sharedOptions],
      page: 1,
      pageSize: 50,
    },
  });
  (
    searchShippingProfiles as Mock<typeof searchShippingProfiles>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: ShippingProfileFixtures.anyPage,
  });
  (searchProductTerms as Mock<typeof searchProductTerms>).mockResolvedValueOnce(
    {
      isSuccess: true,
      value: { items: [ProductTermFixtures.anyType], page: 1, pageSize: 50 },
    },
  );
  (
    searchProductVariants as Mock<typeof searchProductVariants>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: ADMINISTRATION_FIXTURE.variantPage,
  });
  (
    findTaxClassOfProduct as Mock<typeof findTaxClassOfProduct>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: ADMINISTRATION_FIXTURE.taxClass,
  });
  (
    findTaxClassCategoryOfProduct as Mock<typeof findTaxClassCategoryOfProduct>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: ADMINISTRATION_FIXTURE.taxClassCategory,
  });
}

async function callGetProductAdministration(): Promise<unknown> {
  return getProductAdministration(
    ACCESS_TOKEN_FIXTURE,
    ADMINISTRATION_FIXTURE.product.storeId,
    ADMINISTRATION_FIXTURE.product.id,
    { categoryPage: 2, tagPage: 4, variantPage: 3 },
  );
}

describe(getProductAdministration, () => {
  describe('when called, and findProduct() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (findProduct as Mock<typeof findProduct>).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await callGetProductAdministration();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not read anything else', () => {
      expect(searchProductVariants).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and searchProductVariants() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeEveryRead();
      (searchProductVariants as Mock<typeof searchProductVariants>)
        .mockReset()
        .mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await callGetProductAdministration();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeEveryRead();

      result = await callGetProductAdministration();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should read only the shared options of the store', () => {
      expect(searchProductOptions).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        ADMINISTRATION_FIXTURE.product.storeId,
        { isExclusive: false, page: 1, pageSize: 50 },
      );
    });

    it('should read the tax class of the product', () => {
      expect(findTaxClassOfProduct).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        ADMINISTRATION_FIXTURE.product,
      );
    });

    it('should read only a page of the categories and of the tags of the product', () => {
      expect(
        (searchProductRelations as Mock<typeof searchProductRelations>).mock
          .calls,
      ).toStrictEqual([
        [
          ACCESS_TOKEN_FIXTURE,
          ADMINISTRATION_FIXTURE.product.storeId,
          'category',
          {
            page: 2,
            pageSize: 10,
            productId: ADMINISTRATION_FIXTURE.product.id,
          },
        ],
        [
          ACCESS_TOKEN_FIXTURE,
          ADMINISTRATION_FIXTURE.product.storeId,
          'tag',
          {
            page: 4,
            pageSize: 10,
            productId: ADMINISTRATION_FIXTURE.product.id,
          },
        ],
      ]);
    });

    it('should read every type of the store, and no other term', () => {
      expect(searchProductTerms).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        ADMINISTRATION_FIXTURE.product.storeId,
        'type',
        { page: 1, pageSize: 50 },
      );
    });

    it('should read the page of variants', () => {
      expect(searchProductVariants).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        ADMINISTRATION_FIXTURE.product.storeId,
        ADMINISTRATION_FIXTURE.product.id,
        { page: 3, pageSize: 20 },
      );
    });

    it('should return the product with what its page needs', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ADMINISTRATION_FIXTURE,
      });
    });
  });
});

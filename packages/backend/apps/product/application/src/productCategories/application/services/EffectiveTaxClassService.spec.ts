import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { type ProductCategory } from '../../domain/models/ProductCategory.js';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { type ProductCategoryPersistenceOutputPort } from '../ports/ProductCategoryPersistenceOutputPort.js';
import { EffectiveTaxClassService } from './EffectiveTaxClassService.js';

function buildProductCategory(
  mpath: string,
  taxClassId: string | null,
): ProductCategory {
  return {
    ...ProductCategoryFixtures.any,
    id: mpath.split('.').at(-1) as string,
    mpath,
    taxClassId,
  };
}

function buildProduct(id: string, categoryIds: string[]): Product {
  return { ...ProductFixtures.any, categoryIds, id };
}

const CLOTHING: ProductCategory = buildProductCategory(
  'clothing',
  'clothing-tax-class',
);
const JACKETS: ProductCategory = buildProductCategory('clothing.jackets', null);
const LIGHTING: ProductCategory = buildProductCategory('lighting', null);
const PAPER: ProductCategory = buildProductCategory('paper', 'books-tax-class');
const NOTEBOOKS: ProductCategory = buildProductCategory(
  'paper.notebooks',
  'notebooks-tax-class',
);

describe(EffectiveTaxClassService, () => {
  let productCategoryPersistenceOutputPortMock: Mocked<ProductCategoryPersistenceOutputPort>;
  let effectiveTaxClassService: EffectiveTaxClassService;

  beforeAll(() => {
    productCategoryPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    effectiveTaxClassService = new EffectiveTaxClassService(
      productCategoryPersistenceOutputPortMock,
    );
  });

  describe('.classifyProductCategories', () => {
    describe('having no categories', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await effectiveTaxClassService.classifyProductCategories([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not read categories', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having categories with all their ancestors', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await effectiveTaxClassService.classifyProductCategories([
            JACKETS,
            LIGHTING,
            CLOTHING,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not read categories', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return each category with its ancestors and its effective tax class, in the same order', () => {
          expect(result).toStrictEqual([
            {
              ...JACKETS,
              ancestors: [{ id: 'clothing', name: CLOTHING.name }],
              effectiveTaxClass: {
                productCategoryId: 'clothing',
                taxClassId: 'clothing-tax-class',
              },
            },
            { ...LIGHTING, ancestors: [], effectiveTaxClass: null },
            {
              ...CLOTHING,
              ancestors: [],
              effectiveTaxClass: {
                productCategoryId: 'clothing',
                taxClassId: 'clothing-tax-class',
              },
            },
          ]);
        });
      });
    });

    describe('having a category without its ancestors', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [CLOTHING, JACKETS],
          );

          result = await effectiveTaxClassService.classifyProductCategories([
            JACKETS,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should read the ancestors once', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductCategoryFindQuery({
              filters: { ids: ['clothing', 'jackets'] },
            }),
          );
        });

        it('should return its ancestors and the inherited tax class', () => {
          expect(result).toStrictEqual([
            {
              ...JACKETS,
              ancestors: [{ id: 'clothing', name: CLOTHING.name }],
              effectiveTaxClass: {
                productCategoryId: 'clothing',
                taxClassId: 'clothing-tax-class',
              },
            },
          ]);
        });
      });
    });

    describe('having a category deleted before its ancestors are read', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

          result = await effectiveTaxClassService.classifyProductCategories([
            JACKETS,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the category without ancestors or an effective tax class', () => {
          expect(result).toStrictEqual([
            { ...JACKETS, ancestors: [], effectiveTaxClass: null },
          ]);
        });
      });
    });
  });

  describe('.classifyProducts', () => {
    describe('having products without categories', () => {
      describe('when called', () => {
        let productFixture: Product;
        let result: unknown;

        beforeAll(async () => {
          productFixture = buildProduct('gift-box', []);

          result = await effectiveTaxClassService.classifyProducts([
            productFixture,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not read categories', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return the product without an effective tax class', () => {
          expect(result).toStrictEqual([
            { ...productFixture, effectiveTaxClass: null },
          ]);
        });
      });
    });

    describe('having products in categories with ancestors', () => {
      describe('when called', () => {
        let jacketFixture: Product;
        let lampFixture: Product;
        let notebookFixture: Product;
        let result: unknown;

        beforeAll(async () => {
          jacketFixture = buildProduct('jacket', ['jackets']);
          lampFixture = buildProduct('lamp', ['lighting']);
          notebookFixture = buildProduct('notebook', ['jackets', 'notebooks']);

          productCategoryPersistenceOutputPortMock.findMany
            .mockResolvedValueOnce([JACKETS, LIGHTING, NOTEBOOKS])
            .mockResolvedValueOnce([
              CLOTHING,
              JACKETS,
              LIGHTING,
              PAPER,
              NOTEBOOKS,
            ]);

          result = await effectiveTaxClassService.classifyProducts([
            jacketFixture,
            lampFixture,
            notebookFixture,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should read the categories, then their ancestors', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany.mock.calls,
          ).toStrictEqual([
            [
              new ProductCategoryFindQuery({
                filters: { ids: ['jackets', 'lighting', 'notebooks'] },
              }),
            ],
            [
              new ProductCategoryFindQuery({
                filters: {
                  ids: [
                    'clothing',
                    'jackets',
                    'lighting',
                    'paper',
                    'notebooks',
                  ],
                },
              }),
            ],
          ]);
        });

        it('should return each product with the most specific tax class of its categories', () => {
          expect(result).toStrictEqual([
            {
              ...jacketFixture,
              effectiveTaxClass: {
                productCategoryId: 'clothing',
                taxClassId: 'clothing-tax-class',
              },
            },
            { ...lampFixture, effectiveTaxClass: null },
            {
              ...notebookFixture,
              effectiveTaxClass: {
                productCategoryId: 'notebooks',
                taxClassId: 'notebooks-tax-class',
              },
            },
          ]);
        });
      });
    });

    describe('having a product in two categories with a tax class at the same depth', () => {
      describe('when called', () => {
        let productFixture: Product;
        let result: unknown;

        beforeAll(async () => {
          productFixture = buildProduct('gift', ['clothing', 'paper']);

          productCategoryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [PAPER, CLOTHING],
          );

          result = await effectiveTaxClassService.classifyProducts([
            productFixture,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the tax class of the category listed first', () => {
          expect(result).toStrictEqual([
            {
              ...productFixture,
              effectiveTaxClass: {
                productCategoryId: 'paper',
                taxClassId: 'books-tax-class',
              },
            },
          ]);
        });
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CatalogItemsFixtures } from '../fixtures/CatalogItemsFixtures.js';
import { type ProductCatalogOutputPort } from '../ports/ProductCatalogOutputPort.js';
import { CatalogItemFinder } from './CatalogItemFinder.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(CatalogItemFinder, () => {
  let productCatalogOutputPortMock: Mocked<ProductCatalogOutputPort>;
  let catalogItemFinder: CatalogItemFinder;

  beforeAll(() => {
    productCatalogOutputPortMock = {
      findProducts: vitest.fn(),
      findProductVariants: vitest.fn(),
    };
    catalogItemFinder = new CatalogItemFinder(productCatalogOutputPortMock);
  });

  describe('.find', () => {
    describe('having two product variants of one product', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCatalogOutputPortMock.findProductVariants.mockResolvedValueOnce(
            [
              CatalogItemsFixtures.anyProductVariant,
              { ...CatalogItemsFixtures.anyProductVariant, id: 'other' },
            ],
          );
          productCatalogOutputPortMock.findProducts.mockResolvedValueOnce([
            CatalogItemsFixtures.anyProduct,
          ]);
          result = await catalogItemFinder.find(
            new Set([CatalogItemsFixtures.anyProductVariant.id, 'other']),
            new Set(['store']),
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the product variants', () => {
          expect(
            productCatalogOutputPortMock.findProductVariants,
          ).toHaveBeenCalledExactlyOnceWith(
            [CatalogItemsFixtures.anyProductVariant.id, 'other'],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        it('should find their product once', () => {
          expect(
            productCatalogOutputPortMock.findProducts,
          ).toHaveBeenCalledExactlyOnceWith(
            [CatalogItemsFixtures.anyProduct.id],
            DEADLINE_FIXTURE,
          );
        });

        it('should return them by identifier', () => {
          expect(result).toStrictEqual({
            productById: new Map([
              [
                CatalogItemsFixtures.anyProduct.id,
                CatalogItemsFixtures.anyProduct,
              ],
            ]),
            productVariantById: new Map([
              [
                CatalogItemsFixtures.anyProductVariant.id,
                CatalogItemsFixtures.anyProductVariant,
              ],
              [
                'other',
                { ...CatalogItemsFixtures.anyProductVariant, id: 'other' },
              ],
            ]),
          });
        });
      });
    });
  });
});

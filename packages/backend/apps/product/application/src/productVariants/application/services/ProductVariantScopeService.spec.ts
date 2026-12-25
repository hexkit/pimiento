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
import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import { ProductImageNotFoundError } from '../../../products/application/models/ProductImageNotFoundError.js';
import { ProductNotFoundError } from '../../../products/application/models/ProductNotFoundError.js';
import { type ProductPersistenceOutputPort } from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import { ProductVariantNotFoundError } from '../models/ProductVariantNotFoundError.js';
import { ProductVariantOptionsInvalidError } from '../models/ProductVariantOptionsInvalidError.js';
import { type ProductVariantPersistenceOutputPort } from '../ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantScopeService } from './ProductVariantScopeService.js';

describe(ProductVariantScopeService, () => {
  let productMock: Mocked<ProductPersistenceOutputPort>;
  let persistenceMock: Mocked<ProductVariantPersistenceOutputPort>;
  let service: ProductVariantScopeService;

  beforeAll(() => {
    productMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    persistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    service = new ProductVariantScopeService(productMock, persistenceMock);
  });

  describe('.assertImagesOfProduct', () => {
    describe('having an image of the product', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await Promise.resolve().then((): unknown => {
            service.assertImagesOfProduct(
              ProductFixtures.any,
              ProductVariantFixtures.any.imageIds,
            );
            return undefined;
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an image of another product', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await Promise.resolve().then((): unknown => {
              service.assertImagesOfProduct(ProductFixtures.any, ['other']);
              return undefined;
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductImageNotFoundError', () => {
          expect(ProductImageNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findProductOfStore', () => {
    describe('having malformed ids', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.findProductOfStore('not-a-uuid', 'not-a-uuid');
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductNotFoundError', () => {
          expect(ProductNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find the product', () => {
          expect(productMock.findOne).not.toHaveBeenCalled();
        });
      });
    });

    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productMock.findOne.mockResolvedValueOnce(ProductFixtures.any);

          result = await service.findProductOfStore(
            ProductFixtures.any.storeId,
            ProductFixtures.any.id,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the product of the store', () => {
          expect(productMock.findOne).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [ProductFixtures.any.id],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the product', () => {
          expect(result).toStrictEqual(ProductFixtures.any);
        });
      });

      describe('when called, and there is no product', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productMock.findOne.mockResolvedValueOnce(null);

          try {
            await service.findProductOfStore(
              ProductFixtures.any.storeId,
              ProductFixtures.any.id,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductNotFoundError', () => {
          expect(ProductNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findProductVariantsOfProduct', () => {
    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.findProductVariantsOfProduct({
              ids: ['not-a-uuid'],
              productId: ProductVariantFixtures.any.productId,
              storeId: ProductVariantFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductVariantNotFoundError', () => {
          expect(ProductVariantNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find variants', () => {
          expect(persistenceMock.findMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          persistenceMock.findMany.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);

          result = await service.findProductVariantsOfProduct({
            ids: [ProductVariantFixtures.any.id],
            productId: ProductVariantFixtures.any.productId,
            storeId: ProductVariantFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the variants of the product', () => {
          expect(persistenceMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: {
                ids: [ProductVariantFixtures.any.id],
                productIds: [ProductVariantFixtures.any.productId],
                storeIds: [ProductVariantFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the variants', () => {
          expect(result).toStrictEqual([ProductVariantFixtures.any]);
        });
      });

      describe('when called, and there is no variant', () => {
        let thrown: unknown;

        beforeAll(async () => {
          persistenceMock.findMany.mockResolvedValueOnce([]);

          try {
            await service.findProductVariantsOfProduct({
              ids: [ProductVariantFixtures.any.id],
              productId: ProductVariantFixtures.any.productId,
              storeId: ProductVariantFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductVariantNotFoundError', () => {
          expect(ProductVariantNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.getOptionValuesOfProduct', () => {
    describe('having a value of each option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await Promise.resolve().then((): unknown =>
            service.getOptionValuesOfProduct(
              ProductFixtures.any,
              ProductVariantFixtures.any.optionValueIds,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the option values', () => {
          expect(result).toStrictEqual([
            {
              optionId: ProductFixtures.any.options[0]?.optionId,
              valueId: ProductVariantFixtures.any.optionValueIds[0],
            },
          ]);
        });
      });
    });

    describe('having no values', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await Promise.resolve().then((): unknown =>
              service.getOptionValuesOfProduct(ProductFixtures.any, []),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductVariantOptionsInvalidError', () => {
          expect(ProductVariantOptionsInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

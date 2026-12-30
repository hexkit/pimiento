import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type PriceSetOutputPort } from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { type ProductEventOutputPort } from '../../../products/application/ports/ProductEventOutputPort.js';
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';
import { PricedProductVariantFixtures } from '../fixtures/PricedProductVariantFixtures.js';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { CreateManyProductVariantCommand } from '../models/CreateManyProductVariantCommand.js';
import { type CreateProductVariantCommand } from '../models/CreateProductVariantCommand.js';
import { type ProductVariantPersistenceOutputPort } from '../ports/ProductVariantPersistenceOutputPort.js';
import { type ProductVariantScopeService } from '../services/ProductVariantScopeService.js';
import { CreateManyProductVariantCommandHandler } from './CreateManyProductVariantCommandHandler.js';

const CREATE_FIXTURE: CreateProductVariantCommand = {
  barcode: ProductVariantFixtures.any.barcode,
  ean: ProductVariantFixtures.any.ean,
  height: ProductVariantFixtures.any.height,
  hsCode: ProductVariantFixtures.any.hsCode,
  id: ProductVariantFixtures.any.id,
  imageIds: ProductVariantFixtures.any.imageIds,
  length: ProductVariantFixtures.any.length,
  material: ProductVariantFixtures.any.material,
  midCode: ProductVariantFixtures.any.midCode,
  optionValueIds: ProductVariantFixtures.any.optionValueIds,
  originCountry: ProductVariantFixtures.any.originCountry,
  priceSet: { prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }] },
  rank: ProductVariantFixtures.any.rank,
  sku: ProductVariantFixtures.any.sku,
  thumbnail: ProductVariantFixtures.any.thumbnail,
  title: ProductVariantFixtures.any.title,
  upc: ProductVariantFixtures.any.upc,
  weight: ProductVariantFixtures.any.weight,
  width: ProductVariantFixtures.any.width,
};

describe(CreateManyProductVariantCommandHandler, () => {
  let eventMock: Mocked<ProductEventOutputPort>;
  let priceSetMock: Mocked<PriceSetOutputPort>;
  let persistenceMock: Mocked<ProductVariantPersistenceOutputPort>;
  let scopeMock: Mocked<ProductVariantScopeService>;
  let service: CreateManyProductVariantCommandHandler;

  beforeAll(() => {
    eventMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
      publishUpdated: vitest.fn(),
    };
    priceSetMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      update: vitest.fn(),
    };
    persistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    scopeMock = {
      assertImagesOfProduct: vitest.fn(),
      findProductOfStore: vitest.fn(),
      findProductVariantsOfProduct: vitest.fn(),
      getOptionValuesOfProduct: vitest.fn(),
    } as Partial<
      Mocked<ProductVariantScopeService>
    > as Mocked<ProductVariantScopeService>;

    service = new CreateManyProductVariantCommandHandler(
      priceSetMock,
      persistenceMock,
      scopeMock,
      eventMock,
    );
  });

  describe('.handle', () => {
    describe('having no variants', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.handle(
            new CreateManyProductVariantCommand({
              productId: ProductVariantFixtures.any.productId,
              productVariants: [],
              storeId: ProductVariantFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not create price sets', () => {
          expect(priceSetMock.createMany).not.toHaveBeenCalled();
        });

        it('should not announce an update', () => {
          expect(eventMock.publishUpdated).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an invalid variant', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle(
              new CreateManyProductVariantCommand({
                productId: ProductVariantFixtures.any.productId,
                productVariants: [{ ...CREATE_FIXTURE, title: '' }],
                storeId: ProductVariantFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductInvalidError', () => {
          expect(ProductInvalidError.is(thrown)).toBe(true);
        });

        it('should not create price sets', () => {
          expect(priceSetMock.createMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a variant', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          scopeMock.findProductOfStore.mockResolvedValueOnce(
            ProductFixtures.any,
          );
          scopeMock.getOptionValuesOfProduct.mockReturnValueOnce(
            PricedProductVariantFixtures.any
              .optionValues as ProductVariantOptionValue[],
          );
          priceSetMock.createMany.mockResolvedValueOnce([
            ProductVariantFixtures.any.priceSetId,
          ]);

          result = await service.handle(
            new CreateManyProductVariantCommand({
              productId: ProductVariantFixtures.any.productId,
              productVariants: [CREATE_FIXTURE],
              storeId: ProductVariantFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should assert the images', () => {
          expect(
            scopeMock.assertImagesOfProduct,
          ).toHaveBeenCalledExactlyOnceWith(
            ProductFixtures.any,
            ProductVariantFixtures.any.imageIds,
          );
        });

        it('should create the price set', () => {
          expect(priceSetMock.createMany).toHaveBeenCalledExactlyOnceWith([
            { prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }] },
          ]);
        });

        it('should create the variant with its price set', () => {
          expect(persistenceMock.createMany).toHaveBeenCalledExactlyOnceWith([
            PricedProductVariantFixtures.any,
          ]);
        });

        it('should announce the update of the product', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any.id,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the variant is not created', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          scopeMock.findProductOfStore.mockResolvedValueOnce(
            ProductFixtures.any,
          );
          scopeMock.getOptionValuesOfProduct.mockReturnValueOnce(
            PricedProductVariantFixtures.any
              .optionValues as ProductVariantOptionValue[],
          );
          priceSetMock.createMany.mockResolvedValueOnce([
            ProductVariantFixtures.any.priceSetId,
          ]);
          errorFixture = new Error('rejected');
          persistenceMock.createMany.mockRejectedValueOnce(errorFixture);

          try {
            await service.handle(
              new CreateManyProductVariantCommand({
                productId: ProductVariantFixtures.any.productId,
                productVariants: [CREATE_FIXTURE],
                storeId: ProductVariantFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the price set', () => {
          expect(priceSetMock.deleteMany).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.priceSetId,
          ]);
        });

        it('should not announce an update', () => {
          expect(eventMock.publishUpdated).not.toHaveBeenCalled();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and neither the variant is created nor the price set is deleted', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          scopeMock.findProductOfStore.mockResolvedValueOnce(
            ProductFixtures.any,
          );
          scopeMock.getOptionValuesOfProduct.mockReturnValueOnce(
            PricedProductVariantFixtures.any
              .optionValues as ProductVariantOptionValue[],
          );
          priceSetMock.createMany.mockResolvedValueOnce([
            ProductVariantFixtures.any.priceSetId,
          ]);
          errorFixture = new Error('rejected');
          persistenceMock.createMany.mockRejectedValueOnce(errorFixture);
          priceSetMock.deleteMany.mockRejectedValueOnce(
            new Error('price rejected'),
          );

          try {
            await service.handle(
              new CreateManyProductVariantCommand({
                productId: ProductVariantFixtures.any.productId,
                productVariants: [CREATE_FIXTURE],
                storeId: ProductVariantFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the first error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

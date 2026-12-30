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
import { UpdateProductVariantCommandFixtures } from '../fixtures/UpdateProductVariantCommandFixtures.js';
import { type ProductVariantChanges } from '../models/ProductVariantChanges.js';
import { type UpdateProductVariantCommand } from '../models/UpdateProductVariantCommand.js';
import { type ProductVariantPersistenceOutputPort } from '../ports/ProductVariantPersistenceOutputPort.js';
import { type ProductVariantScopeService } from '../services/ProductVariantScopeService.js';
import { UpdateProductVariantCommandHandler } from './UpdateProductVariantCommandHandler.js';

const {
  optionValueIds: _optionValueIds,
  priceSet: _priceSet,
  ...changes
}: Readonly<UpdateProductVariantCommand> = UpdateProductVariantCommandFixtures.withNoChanges;
const CHANGES_FIXTURE: ProductVariantChanges = {
  ...changes,
  optionValues: undefined,
};

describe(UpdateProductVariantCommandHandler, () => {
  let eventMock: Mocked<ProductEventOutputPort>;
  let priceSetMock: Mocked<PriceSetOutputPort>;
  let persistenceMock: Mocked<ProductVariantPersistenceOutputPort>;
  let scopeMock: Mocked<ProductVariantScopeService>;
  let service: UpdateProductVariantCommandHandler;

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

    service = new UpdateProductVariantCommandHandler(
      priceSetMock,
      persistenceMock,
      scopeMock,
      eventMock,
    );
  });

  describe('.handle', () => {
    describe('having an invalid title', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle({
              ...UpdateProductVariantCommandFixtures.withNoChanges,
              title: '',
            });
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

        it('should not announce an update', () => {
          expect(eventMock.publishUpdated).not.toHaveBeenCalled();
        });

        it('should not update the variant', () => {
          expect(persistenceMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a title', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);

          result = await service.handle({
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            title: 'New',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the variant of the product', () => {
          expect(
            scopeMock.findProductVariantsOfProduct,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [ProductVariantFixtures.any.id],
            productId: ProductVariantFixtures.any.productId,
            storeId: ProductVariantFixtures.any.storeId,
          });
        });

        it('should not find the product', () => {
          expect(scopeMock.findProductOfStore).not.toHaveBeenCalled();
        });

        it('should not update the price set', () => {
          expect(priceSetMock.update).not.toHaveBeenCalled();
        });

        it('should update the variant', () => {
          expect(persistenceMock.update).toHaveBeenCalledExactlyOnceWith({
            ...CHANGES_FIXTURE,
            title: 'New',
          });
        });

        it('should announce the update of the product', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.productId,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having prices', () => {
      describe('when called', () => {
        beforeAll(async () => {
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);

          await service.handle({
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            priceSet: {
              prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the price set', () => {
          expect(priceSetMock.update).toHaveBeenCalledExactlyOnceWith({
            id: ProductVariantFixtures.any.priceSetId,
            prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
          });
        });

        it('should update the variant', () => {
          expect(persistenceMock.update).toHaveBeenCalledExactlyOnceWith(
            CHANGES_FIXTURE,
          );
        });
      });

      describe('when called, and the variant is not updated', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('rejected');
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);
          persistenceMock.update.mockRejectedValueOnce(errorFixture);

          try {
            await service.handle({
              ...UpdateProductVariantCommandFixtures.withNoChanges,
              priceSet: {
                prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should announce the update of the prices', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.productId,
          ]);
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having images and option values', () => {
      describe('when called', () => {
        beforeAll(async () => {
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);
          scopeMock.findProductOfStore.mockResolvedValueOnce(
            ProductFixtures.any,
          );
          scopeMock.getOptionValuesOfProduct.mockReturnValueOnce(
            PricedProductVariantFixtures.any
              .optionValues as ProductVariantOptionValue[],
          );

          await service.handle({
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            imageIds: ProductVariantFixtures.any.imageIds,
            optionValueIds: ProductVariantFixtures.any.optionValueIds,
          });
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

        it('should update the variant with the option values', () => {
          expect(persistenceMock.update).toHaveBeenCalledExactlyOnceWith({
            ...CHANGES_FIXTURE,
            imageIds: ProductVariantFixtures.any.imageIds,
            optionValues: PricedProductVariantFixtures.any.optionValues,
          });
        });
      });
    });

    describe('having images only', () => {
      describe('when called', () => {
        beforeAll(async () => {
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);
          scopeMock.findProductOfStore.mockResolvedValueOnce(
            ProductFixtures.any,
          );

          await service.handle({
            ...UpdateProductVariantCommandFixtures.withNoChanges,
            imageIds: [],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not read option values', () => {
          expect(scopeMock.getOptionValuesOfProduct).not.toHaveBeenCalled();
        });

        it('should update the variant', () => {
          expect(persistenceMock.update).toHaveBeenCalledExactlyOnceWith({
            ...CHANGES_FIXTURE,
            imageIds: [],
          });
        });
      });
    });
  });
});

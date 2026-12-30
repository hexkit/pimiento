import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ProductEventOutputPort } from '../../../products/application/ports/ProductEventOutputPort.js';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { type ProductVariantRemovalService } from '../services/ProductVariantRemovalService.js';
import { type ProductVariantScopeService } from '../services/ProductVariantScopeService.js';
import { DeleteManyProductVariantCommandHandler } from './DeleteManyProductVariantCommandHandler.js';

describe(DeleteManyProductVariantCommandHandler, () => {
  let eventMock: Mocked<ProductEventOutputPort>;
  let removalMock: Mocked<ProductVariantRemovalService>;
  let scopeMock: Mocked<ProductVariantScopeService>;
  let service: DeleteManyProductVariantCommandHandler;

  beforeAll(() => {
    eventMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
      publishUpdated: vitest.fn(),
    };
    removalMock = { remove: vitest.fn(), removeMany: vitest.fn() } as Partial<
      Mocked<ProductVariantRemovalService>
    > as Mocked<ProductVariantRemovalService>;
    scopeMock = {
      assertImagesOfProduct: vitest.fn(),
      findProductOfStore: vitest.fn(),
      findProductVariantsOfProduct: vitest.fn(),
      getOptionValuesOfProduct: vitest.fn(),
    } as Partial<
      Mocked<ProductVariantScopeService>
    > as Mocked<ProductVariantScopeService>;

    service = new DeleteManyProductVariantCommandHandler(
      removalMock,
      scopeMock,
      eventMock,
    );
  });

  describe('.handle', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.handle(
            new DeleteManyProductVariantCommand({
              ids: [],
              productId: ProductVariantFixtures.any.productId,
              storeId: ProductVariantFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not remove variants', () => {
          expect(removalMock.remove).not.toHaveBeenCalled();
        });

        it('should not announce an update', () => {
          expect(eventMock.publishUpdated).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);

          result = await service.handle(
            new DeleteManyProductVariantCommand({
              ids: [ProductVariantFixtures.any.id],
              productId: ProductVariantFixtures.any.productId,
              storeId: ProductVariantFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the variants of the product', () => {
          expect(
            scopeMock.findProductVariantsOfProduct,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [ProductVariantFixtures.any.id],
            productId: ProductVariantFixtures.any.productId,
            storeId: ProductVariantFixtures.any.storeId,
          });
        });

        it('should remove the variants', () => {
          expect(removalMock.remove).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any,
          ]);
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

      describe('when called, and productVariantRemovalService.remove() rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database down');
          scopeMock.findProductVariantsOfProduct.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);
          removalMock.remove.mockRejectedValueOnce(errorFixture);

          try {
            await service.handle(
              new DeleteManyProductVariantCommand({
                ids: [ProductVariantFixtures.any.id],
                productId: ProductVariantFixtures.any.productId,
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

        it('should announce the update, because the prices may be gone', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.productId,
          ]);
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

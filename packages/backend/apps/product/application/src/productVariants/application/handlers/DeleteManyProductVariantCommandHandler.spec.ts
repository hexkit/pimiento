import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { type ProductVariantRemovalService } from '../services/ProductVariantRemovalService.js';
import { type ProductVariantScopeService } from '../services/ProductVariantScopeService.js';
import { DeleteManyProductVariantCommandHandler } from './DeleteManyProductVariantCommandHandler.js';

describe(DeleteManyProductVariantCommandHandler, () => {
  let removalMock: Mocked<ProductVariantRemovalService>;
  let scopeMock: Mocked<ProductVariantScopeService>;
  let service: DeleteManyProductVariantCommandHandler;

  beforeAll(() => {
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

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

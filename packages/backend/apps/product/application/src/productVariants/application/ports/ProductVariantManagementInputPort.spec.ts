import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { UpdateProductVariantCommandFixtures } from '../fixtures/UpdateProductVariantCommandFixtures.js';
import { CreateManyProductVariantCommand } from '../models/CreateManyProductVariantCommand.js';
import { DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import { ProductVariantNotFoundError } from '../models/ProductVariantNotFoundError.js';
import { type ProductVariantToUpdate } from '../models/ProductVariantToUpdate.js';
import { UpdateProductVariantCommand } from '../models/UpdateProductVariantCommand.js';
import { ProductVariantManagementInputPort } from './ProductVariantManagementInputPort.js';

describe(ProductVariantManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let productVariantManagementInputPort: ProductVariantManagementInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() };
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    uuidV4GeneratorMock = { generate: vitest.fn() };

    productVariantManagementInputPort = new ProductVariantManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two product variants', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductVariantFixtures.any.id)
            .mockReturnValueOnce(
              ProductVariantFixtures.withRequiredFieldsOnly.id,
            );
          queryBusMock.send.mockResolvedValueOnce([
            ProductVariantFixtures.withRequiredFieldsOnly,
            ProductVariantFixtures.any,
          ]);

          result = await productVariantManagementInputPort.createMany({
            productId: ProductVariantFixtures.any.productId,
            productVariants: [
              {
                barcode: ProductVariantFixtures.any.barcode,
                ean: ProductVariantFixtures.any.ean,
                height: ProductVariantFixtures.any.height,
                hsCode: ProductVariantFixtures.any.hsCode,
                imageIds: ProductVariantFixtures.any.imageIds,
                length: ProductVariantFixtures.any.length,
                material: ProductVariantFixtures.any.material,
                midCode: ProductVariantFixtures.any.midCode,
                optionValueIds: ProductVariantFixtures.any.optionValueIds,
                originCountry: ProductVariantFixtures.any.originCountry,
                priceSet: {
                  prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
                },
                rank: ProductVariantFixtures.any.rank,
                sku: ProductVariantFixtures.any.sku,
                thumbnail: ProductVariantFixtures.any.thumbnail,
                title: ProductVariantFixtures.any.title,
                upc: ProductVariantFixtures.any.upc,
                weight: ProductVariantFixtures.any.weight,
                width: ProductVariantFixtures.any.width,
              },
              {
                barcode: ProductVariantFixtures.withRequiredFieldsOnly.barcode,
                ean: ProductVariantFixtures.withRequiredFieldsOnly.ean,
                height: ProductVariantFixtures.withRequiredFieldsOnly.height,
                hsCode: ProductVariantFixtures.withRequiredFieldsOnly.hsCode,
                imageIds:
                  ProductVariantFixtures.withRequiredFieldsOnly.imageIds,
                length: ProductVariantFixtures.withRequiredFieldsOnly.length,
                material:
                  ProductVariantFixtures.withRequiredFieldsOnly.material,
                midCode: ProductVariantFixtures.withRequiredFieldsOnly.midCode,
                optionValueIds:
                  ProductVariantFixtures.withRequiredFieldsOnly.optionValueIds,
                originCountry:
                  ProductVariantFixtures.withRequiredFieldsOnly.originCountry,
                priceSet: {
                  prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
                },
                rank: ProductVariantFixtures.withRequiredFieldsOnly.rank,
                sku: ProductVariantFixtures.withRequiredFieldsOnly.sku,
                thumbnail:
                  ProductVariantFixtures.withRequiredFieldsOnly.thumbnail,
                title: ProductVariantFixtures.withRequiredFieldsOnly.title,
                upc: ProductVariantFixtures.withRequiredFieldsOnly.upc,
                weight: ProductVariantFixtures.withRequiredFieldsOnly.weight,
                width: ProductVariantFixtures.withRequiredFieldsOnly.width,
              },
            ],
            storeId: ProductVariantFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductVariantCommand({
              productId: ProductVariantFixtures.any.productId,
              productVariants: [
                {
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
                  priceSet: {
                    prices: [
                      { currencyCode: 'usd', decimals: 2, value: 1050n },
                    ],
                  },
                  rank: ProductVariantFixtures.any.rank,
                  sku: ProductVariantFixtures.any.sku,
                  thumbnail: ProductVariantFixtures.any.thumbnail,
                  title: ProductVariantFixtures.any.title,
                  upc: ProductVariantFixtures.any.upc,
                  weight: ProductVariantFixtures.any.weight,
                  width: ProductVariantFixtures.any.width,
                },
                {
                  barcode:
                    ProductVariantFixtures.withRequiredFieldsOnly.barcode,
                  ean: ProductVariantFixtures.withRequiredFieldsOnly.ean,
                  height: ProductVariantFixtures.withRequiredFieldsOnly.height,
                  hsCode: ProductVariantFixtures.withRequiredFieldsOnly.hsCode,
                  id: ProductVariantFixtures.withRequiredFieldsOnly.id,
                  imageIds:
                    ProductVariantFixtures.withRequiredFieldsOnly.imageIds,
                  length: ProductVariantFixtures.withRequiredFieldsOnly.length,
                  material:
                    ProductVariantFixtures.withRequiredFieldsOnly.material,
                  midCode:
                    ProductVariantFixtures.withRequiredFieldsOnly.midCode,
                  optionValueIds:
                    ProductVariantFixtures.withRequiredFieldsOnly
                      .optionValueIds,
                  originCountry:
                    ProductVariantFixtures.withRequiredFieldsOnly.originCountry,
                  priceSet: {
                    prices: [
                      { currencyCode: 'usd', decimals: 2, value: 1050n },
                    ],
                  },
                  rank: ProductVariantFixtures.withRequiredFieldsOnly.rank,
                  sku: ProductVariantFixtures.withRequiredFieldsOnly.sku,
                  thumbnail:
                    ProductVariantFixtures.withRequiredFieldsOnly.thumbnail,
                  title: ProductVariantFixtures.withRequiredFieldsOnly.title,
                  upc: ProductVariantFixtures.withRequiredFieldsOnly.upc,
                  weight: ProductVariantFixtures.withRequiredFieldsOnly.weight,
                  width: ProductVariantFixtures.withRequiredFieldsOnly.width,
                },
              ],
              storeId: ProductVariantFixtures.any.storeId,
            }),
          );
        });

        it('should find the product variants by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: {
                ids: [
                  ProductVariantFixtures.any.id,
                  ProductVariantFixtures.withRequiredFieldsOnly.id,
                ],
              },
            }),
          );
        });

        it('should return the product variants in the order of the request', () => {
          expect(result).toStrictEqual([
            ProductVariantFixtures.any,
            ProductVariantFixtures.withRequiredFieldsOnly,
          ]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('command bus rejected');
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductVariantFixtures.any.id)
            .mockReturnValueOnce(
              ProductVariantFixtures.withRequiredFieldsOnly.id,
            );
          commandBusMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await productVariantManagementInputPort.createMany({
              productId: ProductVariantFixtures.any.productId,
              productVariants: [
                {
                  barcode: ProductVariantFixtures.any.barcode,
                  ean: ProductVariantFixtures.any.ean,
                  height: ProductVariantFixtures.any.height,
                  hsCode: ProductVariantFixtures.any.hsCode,
                  imageIds: ProductVariantFixtures.any.imageIds,
                  length: ProductVariantFixtures.any.length,
                  material: ProductVariantFixtures.any.material,
                  midCode: ProductVariantFixtures.any.midCode,
                  optionValueIds: ProductVariantFixtures.any.optionValueIds,
                  originCountry: ProductVariantFixtures.any.originCountry,
                  priceSet: {
                    prices: [
                      { currencyCode: 'usd', decimals: 2, value: 1050n },
                    ],
                  },
                  rank: ProductVariantFixtures.any.rank,
                  sku: ProductVariantFixtures.any.sku,
                  thumbnail: ProductVariantFixtures.any.thumbnail,
                  title: ProductVariantFixtures.any.title,
                  upc: ProductVariantFixtures.any.upc,
                  weight: ProductVariantFixtures.any.weight,
                  width: ProductVariantFixtures.any.width,
                },
                {
                  barcode:
                    ProductVariantFixtures.withRequiredFieldsOnly.barcode,
                  ean: ProductVariantFixtures.withRequiredFieldsOnly.ean,
                  height: ProductVariantFixtures.withRequiredFieldsOnly.height,
                  hsCode: ProductVariantFixtures.withRequiredFieldsOnly.hsCode,
                  imageIds:
                    ProductVariantFixtures.withRequiredFieldsOnly.imageIds,
                  length: ProductVariantFixtures.withRequiredFieldsOnly.length,
                  material:
                    ProductVariantFixtures.withRequiredFieldsOnly.material,
                  midCode:
                    ProductVariantFixtures.withRequiredFieldsOnly.midCode,
                  optionValueIds:
                    ProductVariantFixtures.withRequiredFieldsOnly
                      .optionValueIds,
                  originCountry:
                    ProductVariantFixtures.withRequiredFieldsOnly.originCountry,
                  priceSet: {
                    prices: [
                      { currencyCode: 'usd', decimals: 2, value: 1050n },
                    ],
                  },
                  rank: ProductVariantFixtures.withRequiredFieldsOnly.rank,
                  sku: ProductVariantFixtures.withRequiredFieldsOnly.sku,
                  thumbnail:
                    ProductVariantFixtures.withRequiredFieldsOnly.thumbnail,
                  title: ProductVariantFixtures.withRequiredFieldsOnly.title,
                  upc: ProductVariantFixtures.withRequiredFieldsOnly.upc,
                  weight: ProductVariantFixtures.withRequiredFieldsOnly.weight,
                  width: ProductVariantFixtures.withRequiredFieldsOnly.width,
                },
              ],
              storeId: ProductVariantFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productVariantManagementInputPort.deleteMany({
            ids: [ProductVariantFixtures.any.id],
            productId: ProductVariantFixtures.any.productId,
            storeId: ProductVariantFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyProductVariantCommand({
              ids: [ProductVariantFixtures.any.id],
              productId: ProductVariantFixtures.any.productId,
              storeId: ProductVariantFixtures.any.storeId,
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductVariantFixtures.any]);

          result = await productVariantManagementInputPort.findMany(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the query', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
            }),
          );
        });

        it('should return the product variants', () => {
          expect(result).toStrictEqual([ProductVariantFixtures.any]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      describe('when called, and the query answers two matches', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            ProductVariantFixtures.any,
            ProductVariantFixtures.withRequiredFieldsOnly,
          ]);

          result = await productVariantManagementInputPort.findOne(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ProductVariantFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await productVariantManagementInputPort.findOne(
            new ProductVariantFindQuery({
              filters: { ids: [ProductVariantFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.update', () => {
    describe('having changes', () => {
      let changesFixture: ProductVariantToUpdate;

      beforeAll(() => {
        changesFixture = {
          ...UpdateProductVariantCommandFixtures.withNoChanges,
          title: 'New',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductVariantFixtures.any]);

          result =
            await productVariantManagementInputPort.update(changesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an Update command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateProductVariantCommand(changesFixture),
          );
        });

        it('should find it in its scope', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: {
                ids: [ProductVariantFixtures.any.id],
                productIds: [ProductVariantFixtures.any.productId],
                storeIds: [ProductVariantFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return it', () => {
          expect(result).toStrictEqual(ProductVariantFixtures.any);
        });
      });

      describe('when called, and it is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await productVariantManagementInputPort.update(changesFixture);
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
});

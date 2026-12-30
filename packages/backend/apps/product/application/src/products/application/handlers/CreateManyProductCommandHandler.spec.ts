import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ShippingProfileReferenceResolver } from '../../../shippingProfileDirectory/application/services/ShippingProfileReferenceResolver.js';
import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { CreateProductCommandFixtures } from '../fixtures/CreateProductCommandFixtures.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { CreateManyProductCommand } from '../models/CreateManyProductCommand.js';
import { ProductInvalidError } from '../models/ProductInvalidError.js';
import { type ProductEventOutputPort } from '../ports/ProductEventOutputPort.js';
import { type ProductPersistenceOutputPort } from '../ports/ProductPersistenceOutputPort.js';
import { type ProductRelationService } from '../services/ProductRelationService.js';
import { CreateManyProductCommandHandler } from './CreateManyProductCommandHandler.js';

describe(CreateManyProductCommandHandler, () => {
  let eventMock: Mocked<ProductEventOutputPort>;
  let persistenceMock: Mocked<ProductPersistenceOutputPort>;
  let relationMock: Mocked<ProductRelationService>;
  let shippingProfileResolverMock: Mocked<ShippingProfileReferenceResolver>;
  let storeResolverMock: Mocked<StoreReferenceResolver>;
  let service: CreateManyProductCommandHandler;

  beforeAll(() => {
    eventMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
      publishUpdated: vitest.fn(),
    };
    persistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    relationMock = { assertRelationsOfStore: vitest.fn() } as Partial<
      Mocked<ProductRelationService>
    > as Mocked<ProductRelationService>;
    shippingProfileResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<ShippingProfileReferenceResolver>
    > as Mocked<ShippingProfileReferenceResolver>;
    storeResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<StoreReferenceResolver>
    > as Mocked<StoreReferenceResolver>;

    service = new CreateManyProductCommandHandler(
      persistenceMock,
      relationMock,
      shippingProfileResolverMock,
      storeResolverMock,
      eventMock,
    );
  });

  describe('.handle', () => {
    describe('having no products', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.handle(
            new CreateManyProductCommand({
              products: [],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not create products', () => {
          expect(persistenceMock.createMany).not.toHaveBeenCalled();
        });

        it('should not announce products', () => {
          expect(eventMock.publishCreated).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an invalid product', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle(
              new CreateManyProductCommand({
                products: [{ ...CreateProductCommandFixtures.any, title: '' }],
                storeId: ProductFixtures.any.storeId,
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

        it('should not create the products', () => {
          expect(persistenceMock.createMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having two products', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.handle(
            new CreateManyProductCommand({
              products: [
                CreateProductCommandFixtures.any,
                CreateProductCommandFixtures.withRequiredFieldsOnly,
              ],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the store', () => {
          expect(storeResolverMock.resolve).toHaveBeenCalledExactlyOnceWith([
            { storeId: ProductFixtures.any.storeId },
          ]);
        });

        it('should assert the relations', () => {
          expect(
            relationMock.assertRelationsOfStore,
          ).toHaveBeenCalledExactlyOnceWith({
            categoryIds: ProductFixtures.any.categoryIds,
            options: CreateProductCommandFixtures.any.options,
            ownedOptionIds: [],
            storeId: ProductFixtures.any.storeId,
            tagIds: ProductFixtures.any.tagIds,
            typeIds: [ProductFixtures.any.typeId],
          });
        });

        it('should resolve the shipping profile', () => {
          expect(
            shippingProfileResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(ProductFixtures.any.storeId, [
            ProductFixtures.any.shippingProfileId,
          ]);
        });

        it('should create the products', () => {
          expect(persistenceMock.createMany).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductCommand({
              products: [
                CreateProductCommandFixtures.any,
                CreateProductCommandFixtures.withRequiredFieldsOnly,
              ],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        it('should announce the products', () => {
          expect(eventMock.publishCreated).toHaveBeenCalledExactlyOnceWith([
            CreateProductCommandFixtures.any.id,
            CreateProductCommandFixtures.withRequiredFieldsOnly.id,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store resolver rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('rejected');
          storeResolverMock.resolve.mockRejectedValueOnce(errorFixture);

          try {
            await service.handle(
              new CreateManyProductCommand({
                products: [
                  CreateProductCommandFixtures.any,
                  CreateProductCommandFixtures.withRequiredFieldsOnly,
                ],
                storeId: ProductFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not create the products', () => {
          expect(persistenceMock.createMany).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the relation service rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('rejected');
          relationMock.assertRelationsOfStore.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await service.handle(
              new CreateManyProductCommand({
                products: [
                  CreateProductCommandFixtures.any,
                  CreateProductCommandFixtures.withRequiredFieldsOnly,
                ],
                storeId: ProductFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not create the products', () => {
          expect(persistenceMock.createMany).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the shipping profile resolver rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('rejected');
          shippingProfileResolverMock.resolve.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await service.handle(
              new CreateManyProductCommand({
                products: [
                  CreateProductCommandFixtures.any,
                  CreateProductCommandFixtures.withRequiredFieldsOnly,
                ],
                storeId: ProductFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not create the products', () => {
          expect(persistenceMock.createMany).not.toHaveBeenCalled();
        });
      });
    });
  });
});

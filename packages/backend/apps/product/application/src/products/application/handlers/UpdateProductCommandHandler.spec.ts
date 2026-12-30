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
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { UpdateProductCommandFixtures } from '../fixtures/UpdateProductCommandFixtures.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { ProductInvalidError } from '../models/ProductInvalidError.js';
import { ProductNotFoundError } from '../models/ProductNotFoundError.js';
import { type UpdateProductCommand } from '../models/UpdateProductCommand.js';
import { type ProductEventOutputPort } from '../ports/ProductEventOutputPort.js';
import { type ProductPersistenceOutputPort } from '../ports/ProductPersistenceOutputPort.js';
import { type ProductRelationService } from '../services/ProductRelationService.js';
import { UpdateProductCommandHandler } from './UpdateProductCommandHandler.js';

describe(UpdateProductCommandHandler, () => {
  let eventMock: Mocked<ProductEventOutputPort>;
  let persistenceMock: Mocked<ProductPersistenceOutputPort>;
  let relationMock: Mocked<ProductRelationService>;
  let shippingProfileResolverMock: Mocked<ShippingProfileReferenceResolver>;
  let service: UpdateProductCommandHandler;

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

    service = new UpdateProductCommandHandler(
      persistenceMock,
      relationMock,
      shippingProfileResolverMock,
      eventMock,
    );
  });

  describe('.handle', () => {
    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle({
              ...UpdateProductCommandFixtures.withNoChanges,
              id: 'not-a-uuid',
            });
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

        it('should not announce an update', () => {
          expect(eventMock.publishUpdated).not.toHaveBeenCalled();
        });

        it('should not update the product', () => {
          expect(persistenceMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle({
              ...UpdateProductCommandFixtures.withNoChanges,
              storeId: 'not-a-uuid',
            });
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

        it('should not update the product', () => {
          expect(persistenceMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid title', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle({
              ...UpdateProductCommandFixtures.withNoChanges,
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

        it('should not update the product', () => {
          expect(persistenceMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, Partial<UpdateProductCommand>]>([
      [
        'categories that replace the others and a category to add',
        { categoryIds: [], categoryIdsToAdd: ['category'] },
      ],
      [
        'tags that replace the others and a tag to add',
        { tagIds: [], tagIdsToAdd: ['tag'] },
      ],
    ])(
      'having %s',
      (_: string, changesFixture: Partial<UpdateProductCommand>) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await service.handle({
                ...UpdateProductCommandFixtures.withNoChanges,
                ...changesFixture,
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

          it('should not update the product', () => {
            expect(persistenceMock.update).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a category and a tag to add', () => {
      describe('when called', () => {
        beforeAll(async () => {
          persistenceMock.findOne.mockResolvedValueOnce(ProductFixtures.any);

          await service.handle({
            ...UpdateProductCommandFixtures.withNoChanges,
            categoryIdsToAdd: ['category'],
            tagIdsToAdd: ['tag'],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should assert that the store has them', () => {
          expect(
            relationMock.assertRelationsOfStore,
          ).toHaveBeenCalledExactlyOnceWith({
            categoryIds: ['category'],
            options: [],
            ownedOptionIds: [ProductFixtures.any.options[0]?.optionId],
            storeId: ProductFixtures.any.storeId,
            tagIds: ['tag'],
            typeIds: [],
          });
        });

        it('should announce the update', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any.id,
          ]);
        });
      });
    });

    describe('having no relations', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          persistenceMock.findOne.mockResolvedValueOnce(ProductFixtures.any);

          result = await service.handle({
            ...UpdateProductCommandFixtures.withNoChanges,
            typeId: null,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the product of the store', () => {
          expect(persistenceMock.findOne).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [ProductFixtures.any.id],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should resolve no shipping profile', () => {
          expect(
            shippingProfileResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(ProductFixtures.any.storeId, []);
        });

        it('should update the product', () => {
          expect(persistenceMock.update).toHaveBeenCalledExactlyOnceWith({
            ...UpdateProductCommandFixtures.withNoChanges,
            typeId: null,
          });
        });

        it('should announce the update', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any.id,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have the product', () => {
        let thrown: unknown;

        beforeAll(async () => {
          persistenceMock.findOne.mockResolvedValueOnce(null);

          try {
            await service.handle({
              ...UpdateProductCommandFixtures.withNoChanges,
              typeId: null,
            });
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

        it('should not update the product', () => {
          expect(persistenceMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having every relation', () => {
      describe('when called', () => {
        beforeAll(async () => {
          persistenceMock.findOne.mockResolvedValueOnce(ProductFixtures.any);

          await service.handle({
            ...UpdateProductCommandFixtures.withNoChanges,
            categoryIds: ['category'],
            options: [],
            shippingProfileId: 'profile',
            tagIds: ['tag'],
            typeId: 'type',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should assert the relations with the options of the product', () => {
          expect(
            relationMock.assertRelationsOfStore,
          ).toHaveBeenCalledExactlyOnceWith({
            categoryIds: ['category'],
            options: [],
            ownedOptionIds: [ProductFixtures.any.options[0]?.optionId],
            storeId: ProductFixtures.any.storeId,
            tagIds: ['tag'],
            typeIds: ['type'],
          });
        });

        it('should resolve the shipping profile', () => {
          expect(
            shippingProfileResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(ProductFixtures.any.storeId, [
            'profile',
          ]);
        });
      });

      describe('when called, and the relation service rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          persistenceMock.findOne.mockResolvedValueOnce(ProductFixtures.any);
          errorFixture = new Error('rejected');
          relationMock.assertRelationsOfStore.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await service.handle({
              ...UpdateProductCommandFixtures.withNoChanges,
              tagIds: ['tag'],
            });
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

        it('should not update the product', () => {
          expect(persistenceMock.update).not.toHaveBeenCalled();
        });
      });
    });
  });
});

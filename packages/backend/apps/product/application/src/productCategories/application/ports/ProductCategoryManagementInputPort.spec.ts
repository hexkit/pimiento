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
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.js';
import { ProductCategoryWithAncestorsFixtures } from '../fixtures/ProductCategoryWithAncestorsFixtures.js';
import { UpdateProductCategoryCommandFixtures } from '../fixtures/UpdateProductCategoryCommandFixtures.js';
import { CreateManyProductCategoryCommand } from '../models/CreateManyProductCategoryCommand.js';
import { DeleteManyProductCategoryCommand } from '../models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import { type ProductCategoryToUpdate } from '../models/ProductCategoryToUpdate.js';
import { UpdateProductCategoryCommand } from '../models/UpdateProductCategoryCommand.js';
import { ProductCategoryManagementInputPort } from './ProductCategoryManagementInputPort.js';

describe(ProductCategoryManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let productCategoryManagementInputPort: ProductCategoryManagementInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() };
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    uuidV4GeneratorMock = { generate: vitest.fn() };

    productCategoryManagementInputPort = new ProductCategoryManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two product categories', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductCategoryFixtures.any.id)
            .mockReturnValueOnce(
              ProductCategoryFixtures.withParentCategoryId.id,
            );
          queryBusMock.send.mockResolvedValueOnce([
            ProductCategoryWithAncestorsFixtures.withInheritedTaxClass,
            ProductCategoryWithAncestorsFixtures.any,
          ]);

          result = await productCategoryManagementInputPort.createMany([
            {
              description: ProductCategoryFixtures.any.description,
              handle: 'custom',
              isActive: true,
              isInternal: false,
              name: ` ${ProductCategoryFixtures.any.name} `,
              parentCategoryId: undefined,
              rank: undefined,
              storeId: ProductCategoryFixtures.any.storeId,
              taxClassId: ProductCategoryFixtures.any.taxClassId ?? undefined,
            },
            {
              description: undefined,
              handle: undefined,
              isActive: true,
              isInternal: false,
              name: ProductCategoryFixtures.withParentCategoryId.name,
              parentCategoryId: ProductCategoryFixtures.any.id,
              rank: 1,
              storeId: ProductCategoryFixtures.any.storeId,
              taxClassId: undefined,
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateMany command with trimmed names', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductCategoryCommand([
              {
                description: ProductCategoryFixtures.any.description,
                handle: 'custom',
                id: ProductCategoryFixtures.any.id,
                isActive: true,
                isInternal: false,
                name: ProductCategoryFixtures.any.name,
                parentCategoryId: ProductCategoryFixtures.any.parentCategoryId,
                rank: ProductCategoryFixtures.any.rank,
                storeId: ProductCategoryFixtures.any.storeId,
                taxClassId: ProductCategoryFixtures.any.taxClassId,
              },
              {
                description:
                  ProductCategoryFixtures.withParentCategoryId.description,
                handle: 'shirts',
                id: ProductCategoryFixtures.withParentCategoryId.id,
                isActive: true,
                isInternal: false,
                name: ProductCategoryFixtures.withParentCategoryId.name,
                parentCategoryId:
                  ProductCategoryFixtures.withParentCategoryId.parentCategoryId,
                rank: ProductCategoryFixtures.withParentCategoryId.rank,
                storeId: ProductCategoryFixtures.withParentCategoryId.storeId,
                taxClassId:
                  ProductCategoryFixtures.withParentCategoryId.taxClassId,
              },
            ]),
          );
        });

        it('should find the product categories by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductCategoryFindQuery({
              filters: {
                ids: [
                  ProductCategoryFixtures.any.id,
                  ProductCategoryFixtures.withParentCategoryId.id,
                ],
              },
            }),
          );
        });

        it('should return the product categories in the order of the request', () => {
          expect(result).toStrictEqual([
            ProductCategoryWithAncestorsFixtures.any,
            ProductCategoryWithAncestorsFixtures.withInheritedTaxClass,
          ]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('command bus rejected');
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductCategoryFixtures.any.id)
            .mockReturnValueOnce(
              ProductCategoryFixtures.withParentCategoryId.id,
            );
          commandBusMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await productCategoryManagementInputPort.createMany([
              {
                description: ProductCategoryFixtures.any.description,
                handle: 'custom',
                isActive: true,
                isInternal: false,
                name: ProductCategoryFixtures.any.name,
                parentCategoryId: undefined,
                rank: undefined,
                storeId: ProductCategoryFixtures.any.storeId,
                taxClassId: ProductCategoryFixtures.any.taxClassId ?? undefined,
              },
              {
                description: undefined,
                handle: undefined,
                isActive: true,
                isInternal: false,
                name: ProductCategoryFixtures.withParentCategoryId.name,
                parentCategoryId: ProductCategoryFixtures.any.id,
                rank: 1,
                storeId: ProductCategoryFixtures.any.storeId,
                taxClassId: undefined,
              },
            ]);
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
          result = await productCategoryManagementInputPort.deleteMany({
            ids: [ProductCategoryFixtures.any.id],
            storeId: ProductCategoryFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyProductCategoryCommand({
              ids: [ProductCategoryFixtures.any.id],
              storeId: ProductCategoryFixtures.any.storeId,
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
          queryBusMock.send.mockResolvedValueOnce([
            ProductCategoryWithAncestorsFixtures.any,
          ]);

          result = await productCategoryManagementInputPort.findMany(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the query', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
            }),
          );
        });

        it('should return the product categories', () => {
          expect(result).toStrictEqual([
            ProductCategoryWithAncestorsFixtures.any,
          ]);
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
            ProductCategoryWithAncestorsFixtures.any,
            ProductCategoryWithAncestorsFixtures.withInheritedTaxClass,
          ]);

          result = await productCategoryManagementInputPort.findOne(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(
            ProductCategoryWithAncestorsFixtures.any,
          );
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await productCategoryManagementInputPort.findOne(
            new ProductCategoryFindQuery({
              filters: { ids: [ProductCategoryFixtures.any.id] },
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
      let changesFixture: ProductCategoryToUpdate;

      beforeAll(() => {
        changesFixture = {
          ...UpdateProductCategoryCommandFixtures.withNoChanges,
          name: ' Clothes ',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            ProductCategoryWithAncestorsFixtures.any,
          ]);

          result =
            await productCategoryManagementInputPort.update(changesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an Update command with the trimmed name', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateProductCategoryCommand({
              ...changesFixture,
              name: 'Clothes',
            }),
          );
        });

        it('should find it in its scope', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductCategoryFindQuery({
              filters: {
                ids: [ProductCategoryFixtures.any.id],
                storeIds: [ProductCategoryFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return it', () => {
          expect(result).toStrictEqual(
            ProductCategoryWithAncestorsFixtures.any,
          );
        });
      });

      describe('when called, and it is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await productCategoryManagementInputPort.update(changesFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductCategoryNotFoundError', () => {
          expect(ProductCategoryNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

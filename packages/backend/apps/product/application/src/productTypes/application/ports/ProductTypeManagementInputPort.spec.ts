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
import { type ProductType } from '../../domain/models/ProductType.js';
import { ProductTypeFixtures } from '../fixtures/ProductTypeFixtures.js';
import { CreateManyProductTypeCommand } from '../models/CreateManyProductTypeCommand.js';
import { DeleteManyProductTypeCommand } from '../models/DeleteManyProductTypeCommand.js';
import { ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../models/ProductTypeNotFoundError.js';
import { type ProductTypeToUpdate } from '../models/ProductTypeToUpdate.js';
import { UpdateProductTypeCommand } from '../models/UpdateProductTypeCommand.js';
import { ProductTypeManagementInputPort } from './ProductTypeManagementInputPort.js';

describe(ProductTypeManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let productTypeManagementInputPort: ProductTypeManagementInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    productTypeManagementInputPort = new ProductTypeManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having product types', () => {
      describe('when called', () => {
        let shirtFixture: ProductType;
        let trousersFixture: ProductType;
        let result: unknown;

        beforeAll(async () => {
          shirtFixture = ProductTypeFixtures.any;
          trousersFixture = ProductTypeFixtures.withValueTrousers;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(shirtFixture.id)
            .mockReturnValueOnce(trousersFixture.id);
          queryBusMock.send.mockResolvedValueOnce([
            trousersFixture,
            shirtFixture,
          ]);

          result = await productTypeManagementInputPort.createMany([
            {
              storeId: shirtFixture.storeId,
              value: shirtFixture.value,
            },
            {
              storeId: trousersFixture.storeId,
              value: trousersFixture.value,
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyProductTypeCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductTypeCommand([
              {
                id: shirtFixture.id,
                storeId: shirtFixture.storeId,
                value: shirtFixture.value,
              },
              {
                id: trousersFixture.id,
                storeId: trousersFixture.storeId,
                value: trousersFixture.value,
              },
            ]),
          );
        });

        it('should find the product types by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTypeFindQuery({
              filters: {
                ids: [shirtFixture.id, trousersFixture.id],
              },
            }),
          );
        });

        it('should return the product types in the order of the request', () => {
          expect(result).toStrictEqual([shirtFixture, trousersFixture]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            ProductTypeFixtures.any.id,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await productTypeManagementInputPort.createMany([
              {
                storeId: ProductTypeFixtures.any.storeId,
                value: ProductTypeFixtures.any.value,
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
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no product types', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await productTypeManagementInputPort.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyProductTypeCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductTypeCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should find product types with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTypeFindQuery({
              filters: {
                ids: [],
              },
            }),
          );
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let propertiesFixture: DeleteManyProductTypeCommand;
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            ids: [
              ProductTypeFixtures.any.id,
              ProductTypeFixtures.withValueTrousers.id,
            ],
            storeId: ProductTypeFixtures.any.storeId,
          };

          result =
            await productTypeManagementInputPort.deleteMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyProductTypeCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyProductTypeCommand(propertiesFixture),
          );
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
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
        let propertiesFixture: ProductTypeFindQuery;
        let productTypesFixture: ProductType[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: {
              storeIds: [ProductTypeFixtures.any.storeId],
              valueLike: 'Shir',
            },
            pagination: { page: 2, pageSize: 5 },
          };
          productTypesFixture = [ProductTypeFixtures.withValueTrousers];

          queryBusMock.send.mockResolvedValueOnce(productTypesFixture);

          result =
            await productTypeManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a ProductTypeFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTypeFindQuery(propertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the product types', () => {
          expect(result).toBe(productTypesFixture);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a product type to update', () => {
      let productTypeToUpdateFixture: ProductTypeToUpdate;

      beforeAll(() => {
        productTypeToUpdateFixture = {
          id: ProductTypeFixtures.any.id,
          storeId: ProductTypeFixtures.any.storeId,
          value: ProductTypeFixtures.any.value,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductTypeFixtures.any]);

          result = await productTypeManagementInputPort.update(
            productTypeToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateProductTypeCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateProductTypeCommand(productTypeToUpdateFixture),
          );
        });

        it('should find the product type of the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTypeFindQuery({
              filters: {
                ids: [ProductTypeFixtures.any.id],
                storeIds: [ProductTypeFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the product type', () => {
          expect(result).toStrictEqual(ProductTypeFixtures.any);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await productTypeManagementInputPort.update(
              productTypeToUpdateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the product type is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await productTypeManagementInputPort.update(
              productTypeToUpdateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTypeNotFoundError', () => {
          expect(ProductTypeNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: ProductTypeFindQuery;

      beforeAll(() => {
        propertiesFixture = new ProductTypeFindQuery({
          filters: { ids: [ProductTypeFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductTypeFixtures.any]);

          result =
            await productTypeManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the ProductTypeFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(ProductTypeFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await productTypeManagementInputPort.findOne(propertiesFixture);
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
});

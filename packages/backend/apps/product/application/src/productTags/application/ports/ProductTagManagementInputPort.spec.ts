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
import { type ProductTag } from '../../domain/models/ProductTag.js';
import { ProductTagFixtures } from '../fixtures/ProductTagFixtures.js';
import { CreateManyProductTagCommand } from '../models/CreateManyProductTagCommand.js';
import { DeleteManyProductTagCommand } from '../models/DeleteManyProductTagCommand.js';
import { ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../models/ProductTagNotFoundError.js';
import { type ProductTagToUpdate } from '../models/ProductTagToUpdate.js';
import { UpdateProductTagCommand } from '../models/UpdateProductTagCommand.js';
import { ProductTagManagementInputPort } from './ProductTagManagementInputPort.js';

describe(ProductTagManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let productTagManagementInputPort: ProductTagManagementInputPort;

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

    productTagManagementInputPort = new ProductTagManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having product tags', () => {
      describe('when called', () => {
        let summerFixture: ProductTag;
        let saleFixture: ProductTag;
        let result: unknown;

        beforeAll(async () => {
          summerFixture = ProductTagFixtures.any;
          saleFixture = ProductTagFixtures.withValueSale;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(summerFixture.id)
            .mockReturnValueOnce(saleFixture.id);
          queryBusMock.send.mockResolvedValueOnce([saleFixture, summerFixture]);

          result = await productTagManagementInputPort.createMany([
            {
              storeId: summerFixture.storeId,
              value: ` ${summerFixture.value} `,
            },
            {
              storeId: saleFixture.storeId,
              value: saleFixture.value,
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyProductTagCommand with trimmed values', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductTagCommand([
              {
                id: summerFixture.id,
                storeId: summerFixture.storeId,
                value: summerFixture.value,
              },
              {
                id: saleFixture.id,
                storeId: saleFixture.storeId,
                value: saleFixture.value,
              },
            ]),
          );
        });

        it('should find the product tags by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTagFindQuery({
              filters: {
                ids: [summerFixture.id, saleFixture.id],
              },
            }),
          );
        });

        it('should return the product tags in the order of the request', () => {
          expect(result).toStrictEqual([summerFixture, saleFixture]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            ProductTagFixtures.any.id,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await productTagManagementInputPort.createMany([
              {
                storeId: ProductTagFixtures.any.storeId,
                value: ProductTagFixtures.any.value,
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

    describe('having no product tags', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await productTagManagementInputPort.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyProductTagCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductTagCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should find product tags with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTagFindQuery({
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
        let propertiesFixture: DeleteManyProductTagCommand;
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            ids: [
              ProductTagFixtures.any.id,
              ProductTagFixtures.withValueSale.id,
            ],
            storeId: ProductTagFixtures.any.storeId,
          };

          result =
            await productTagManagementInputPort.deleteMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyProductTagCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyProductTagCommand(propertiesFixture),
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
        let propertiesFixture: ProductTagFindQuery;
        let productTagsFixture: ProductTag[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: {
              storeIds: [ProductTagFixtures.any.storeId],
              valueLike: 'Summ',
            },
            pagination: { page: 2, pageSize: 5 },
          };
          productTagsFixture = [ProductTagFixtures.withValueSale];

          queryBusMock.send.mockResolvedValueOnce(productTagsFixture);

          result =
            await productTagManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a ProductTagFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTagFindQuery(propertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the product tags', () => {
          expect(result).toBe(productTagsFixture);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a product tag to update', () => {
      let productTagToUpdateFixture: ProductTagToUpdate;

      beforeAll(() => {
        productTagToUpdateFixture = {
          id: ProductTagFixtures.any.id,
          storeId: ProductTagFixtures.any.storeId,
          value: ` ${ProductTagFixtures.any.value} `,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductTagFixtures.any]);

          result = await productTagManagementInputPort.update(
            productTagToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateProductTagCommand with the trimmed value', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateProductTagCommand({
              ...productTagToUpdateFixture,
              value: ProductTagFixtures.any.value,
            }),
          );
        });

        it('should find the product tag of the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductTagFindQuery({
              filters: {
                ids: [ProductTagFixtures.any.id],
                storeIds: [ProductTagFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the product tag', () => {
          expect(result).toStrictEqual(ProductTagFixtures.any);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await productTagManagementInputPort.update(
              productTagToUpdateFixture,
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

      describe('when called, and the product tag is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await productTagManagementInputPort.update(
              productTagToUpdateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTagNotFoundError', () => {
          expect(ProductTagNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: ProductTagFindQuery;

      beforeAll(() => {
        propertiesFixture = new ProductTagFindQuery({
          filters: { ids: [ProductTagFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductTagFixtures.any]);

          result =
            await productTagManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the ProductTagFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(ProductTagFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await productTagManagementInputPort.findOne(propertiesFixture);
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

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
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { CreateManyProductOptionCommand } from '../models/CreateManyProductOptionCommand.js';
import { DeleteManyProductOptionCommand } from '../models/DeleteManyProductOptionCommand.js';
import { ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import { ProductOptionNotFoundError } from '../models/ProductOptionNotFoundError.js';
import { type ProductOptionToUpdate } from '../models/ProductOptionToUpdate.js';
import { UpdateProductOptionCommand } from '../models/UpdateProductOptionCommand.js';
import { ProductOptionManagementInputPort } from './ProductOptionManagementInputPort.js';

describe(ProductOptionManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let productOptionManagementInputPort: ProductOptionManagementInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() };
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    uuidV4GeneratorMock = { generate: vitest.fn() };

    productOptionManagementInputPort = new ProductOptionManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two product options', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductOptionFixtures.any.id)
            .mockReturnValueOnce('value-1')
            .mockReturnValueOnce('value-2')
            .mockReturnValueOnce(ProductOptionFixtures.withIsExclusiveTrue.id)
            .mockReturnValueOnce('value-3');
          queryBusMock.send.mockResolvedValueOnce([
            ProductOptionFixtures.withIsExclusiveTrue,
            ProductOptionFixtures.any,
          ]);

          result = await productOptionManagementInputPort.createMany([
            {
              storeId: ProductOptionFixtures.any.storeId,
              title: ProductOptionFixtures.any.title,
              values: ['S', 'M'],
            },
            {
              storeId: ProductOptionFixtures.any.storeId,
              title: 'Colour',
              values: ['Red'],
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductOptionCommand([
              {
                id: ProductOptionFixtures.any.id,
                storeId: ProductOptionFixtures.any.storeId,
                title: ProductOptionFixtures.any.title,
                values: [
                  { id: 'value-1', value: 'S' },
                  { id: 'value-2', value: 'M' },
                ],
              },
              {
                id: ProductOptionFixtures.withIsExclusiveTrue.id,
                storeId: ProductOptionFixtures.any.storeId,
                title: 'Colour',
                values: [{ id: 'value-3', value: 'Red' }],
              },
            ]),
          );
        });

        it('should find the product options by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductOptionFindQuery({
              filters: {
                ids: [
                  ProductOptionFixtures.any.id,
                  ProductOptionFixtures.withIsExclusiveTrue.id,
                ],
              },
            }),
          );
        });

        it('should return the product options in the order of the request', () => {
          expect(result).toStrictEqual([
            ProductOptionFixtures.any,
            ProductOptionFixtures.withIsExclusiveTrue,
          ]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('command bus rejected');
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductOptionFixtures.any.id)
            .mockReturnValueOnce('value-1')
            .mockReturnValueOnce('value-2')
            .mockReturnValueOnce(ProductOptionFixtures.withIsExclusiveTrue.id)
            .mockReturnValueOnce('value-3');
          commandBusMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await productOptionManagementInputPort.createMany([
              {
                storeId: ProductOptionFixtures.any.storeId,
                title: ProductOptionFixtures.any.title,
                values: ['S', 'M'],
              },
              {
                storeId: ProductOptionFixtures.any.storeId,
                title: 'Colour',
                values: ['Red'],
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
          result = await productOptionManagementInputPort.deleteMany({
            ids: [ProductOptionFixtures.any.id],
            storeId: ProductOptionFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyProductOptionCommand({
              ids: [ProductOptionFixtures.any.id],
              storeId: ProductOptionFixtures.any.storeId,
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
          queryBusMock.send.mockResolvedValueOnce([ProductOptionFixtures.any]);

          result = await productOptionManagementInputPort.findMany(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the query', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
            }),
          );
        });

        it('should return the product options', () => {
          expect(result).toStrictEqual([ProductOptionFixtures.any]);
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
            ProductOptionFixtures.any,
            ProductOptionFixtures.withIsExclusiveTrue,
          ]);

          result = await productOptionManagementInputPort.findOne(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ProductOptionFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await productOptionManagementInputPort.findOne(
            new ProductOptionFindQuery({
              filters: { ids: [ProductOptionFixtures.any.id] },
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
      let changesFixture: ProductOptionToUpdate;

      beforeAll(() => {
        changesFixture = {
          id: ProductOptionFixtures.any.id,
          storeId: ProductOptionFixtures.any.storeId,
          title: 'Size',
          values: [{ id: undefined, value: 'XL' }],
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ProductOptionFixtures.any]);

          result =
            await productOptionManagementInputPort.update(changesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an Update command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateProductOptionCommand(changesFixture),
          );
        });

        it('should find it in its scope', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductOptionFindQuery({
              filters: {
                ids: [ProductOptionFixtures.any.id],
                storeIds: [ProductOptionFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return it', () => {
          expect(result).toStrictEqual(ProductOptionFixtures.any);
        });
      });

      describe('when called, and it is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await productOptionManagementInputPort.update(changesFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

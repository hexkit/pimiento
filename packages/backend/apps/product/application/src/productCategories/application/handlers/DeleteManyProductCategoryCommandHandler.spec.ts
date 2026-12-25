import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.js';
import { DeleteManyProductCategoryCommand } from '../models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import { type ProductCategoryPersistenceOutputPort } from '../ports/ProductCategoryPersistenceOutputPort.js';
import { DeleteManyProductCategoryCommandHandler } from './DeleteManyProductCategoryCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = ProductCategoryFixtures.any.storeId,
): DeleteManyProductCategoryCommand {
  return new DeleteManyProductCategoryCommand({ ids, storeId });
}

describe(DeleteManyProductCategoryCommandHandler, () => {
  let productCategoryPersistenceOutputPortMock: Mocked<ProductCategoryPersistenceOutputPort>;
  let deleteManyProductCategoryCommandHandler: DeleteManyProductCategoryCommandHandler;

  beforeAll(() => {
    productCategoryPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyProductCategoryCommandHandler =
      new DeleteManyProductCategoryCommandHandler(
        productCategoryPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having product categories of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyProductCategoryCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            ProductCategoryFixtures.any.id,
            ProductCategoryFixtures.any.id.toUpperCase(),
          ]);

          productCategoryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ProductCategoryFixtures.any],
          );

          result =
            await deleteManyProductCategoryCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryPersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductCategoryFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call productCategoryPersistenceOutputPort.deleteMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having no identifiers', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await deleteManyProductCategoryCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productCategoryPersistenceOutputPort', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            productCategoryPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyProductCategoryCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([ProductCategoryFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a product category identifier that is not a UUID',
        buildCommandFixture([ProductCategoryFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyProductCategoryCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyProductCategoryCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call productCategoryPersistenceOutputPort', () => {
            expect(
              productCategoryPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              productCategoryPersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a ProductCategoryNotFoundError', () => {
            expect(result).toStrictEqual(new ProductCategoryNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no product category of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ProductCategoryFixtures.any],
          );

          try {
            await deleteManyProductCategoryCommandHandler.handle(
              buildCommandFixture([
                ProductCategoryFixtures.any.id,
                '50000000-0000-4000-8000-000000000099',
              ]),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productCategoryPersistenceOutputPort.deleteMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ProductCategoryNotFoundError', () => {
          expect(result).toStrictEqual(new ProductCategoryNotFoundError());
        });
      });
    });
  });
});

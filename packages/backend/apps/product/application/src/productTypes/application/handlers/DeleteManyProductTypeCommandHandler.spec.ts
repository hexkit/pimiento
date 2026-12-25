import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductTypeFixtures } from '../fixtures/ProductTypeFixtures.js';
import { DeleteManyProductTypeCommand } from '../models/DeleteManyProductTypeCommand.js';
import { ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../models/ProductTypeNotFoundError.js';
import { type ProductTypePersistenceOutputPort } from '../ports/ProductTypePersistenceOutputPort.js';
import { DeleteManyProductTypeCommandHandler } from './DeleteManyProductTypeCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = ProductTypeFixtures.any.storeId,
): DeleteManyProductTypeCommand {
  return new DeleteManyProductTypeCommand({ ids, storeId });
}

describe(DeleteManyProductTypeCommandHandler, () => {
  let productTypePersistenceOutputPortMock: Mocked<ProductTypePersistenceOutputPort>;
  let deleteManyProductTypeCommandHandler: DeleteManyProductTypeCommandHandler;

  beforeAll(() => {
    productTypePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyProductTypeCommandHandler =
      new DeleteManyProductTypeCommandHandler(
        productTypePersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having product types of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyProductTypeCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            ProductTypeFixtures.any.id,
            ProductTypeFixtures.any.id.toUpperCase(),
          ]);

          productTypePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ProductTypeFixtures.any,
          ]);

          result =
            await deleteManyProductTypeCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypePersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            productTypePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductTypeFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call productTypePersistenceOutputPort.deleteMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.deleteMany,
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
          result = await deleteManyProductTypeCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productTypePersistenceOutputPort', () => {
          expect(
            productTypePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            productTypePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyProductTypeCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([ProductTypeFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a product type identifier that is not a UUID',
        buildCommandFixture([ProductTypeFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyProductTypeCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyProductTypeCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call productTypePersistenceOutputPort', () => {
            expect(
              productTypePersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              productTypePersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a ProductTypeNotFoundError', () => {
            expect(result).toStrictEqual(new ProductTypeNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no product type of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTypePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ProductTypeFixtures.any,
          ]);

          try {
            await deleteManyProductTypeCommandHandler.handle(
              buildCommandFixture([
                ProductTypeFixtures.any.id,
                '60000000-0000-4000-8000-000000000099',
              ]),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productTypePersistenceOutputPort.deleteMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ProductTypeNotFoundError', () => {
          expect(result).toStrictEqual(new ProductTypeNotFoundError());
        });
      });
    });
  });
});

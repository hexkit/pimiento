import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { DeleteManyProductOptionCommand } from '../models/DeleteManyProductOptionCommand.js';
import { ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import { ProductOptionNotFoundError } from '../models/ProductOptionNotFoundError.js';
import { type ProductOptionPersistenceOutputPort } from '../ports/ProductOptionPersistenceOutputPort.js';
import { DeleteManyProductOptionCommandHandler } from './DeleteManyProductOptionCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = ProductOptionFixtures.any.storeId,
): DeleteManyProductOptionCommand {
  return new DeleteManyProductOptionCommand({ ids, storeId });
}

describe(DeleteManyProductOptionCommandHandler, () => {
  let productOptionPersistenceOutputPortMock: Mocked<ProductOptionPersistenceOutputPort>;
  let deleteManyProductOptionCommandHandler: DeleteManyProductOptionCommandHandler;

  beforeAll(() => {
    productOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyProductOptionCommandHandler =
      new DeleteManyProductOptionCommandHandler(
        productOptionPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having product options of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyProductOptionCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            ProductOptionFixtures.any.id,
            ProductOptionFixtures.any.id.toUpperCase(),
          ]);

          productOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ProductOptionFixtures.any],
          );

          result =
            await deleteManyProductOptionCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionPersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            productOptionPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductOptionFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call productOptionPersistenceOutputPort.deleteMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.deleteMany,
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
          result = await deleteManyProductOptionCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productOptionPersistenceOutputPort', () => {
          expect(
            productOptionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            productOptionPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyProductOptionCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([ProductOptionFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a product option identifier that is not a UUID',
        buildCommandFixture([ProductOptionFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyProductOptionCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyProductOptionCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call productOptionPersistenceOutputPort', () => {
            expect(
              productOptionPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              productOptionPersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a ProductOptionNotFoundError', () => {
            expect(result).toStrictEqual(new ProductOptionNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no product option of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ProductOptionFixtures.any],
          );

          try {
            await deleteManyProductOptionCommandHandler.handle(
              buildCommandFixture([
                ProductOptionFixtures.any.id,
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

        it('should not call productOptionPersistenceOutputPort.deleteMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ProductOptionNotFoundError', () => {
          expect(result).toStrictEqual(new ProductOptionNotFoundError());
        });
      });
    });
  });
});

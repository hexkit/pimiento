import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductTagFixtures } from '../fixtures/ProductTagFixtures.js';
import { DeleteManyProductTagCommand } from '../models/DeleteManyProductTagCommand.js';
import { ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../models/ProductTagNotFoundError.js';
import { type ProductTagPersistenceOutputPort } from '../ports/ProductTagPersistenceOutputPort.js';
import { DeleteManyProductTagCommandHandler } from './DeleteManyProductTagCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = ProductTagFixtures.any.storeId,
): DeleteManyProductTagCommand {
  return new DeleteManyProductTagCommand({ ids, storeId });
}

describe(DeleteManyProductTagCommandHandler, () => {
  let productTagPersistenceOutputPortMock: Mocked<ProductTagPersistenceOutputPort>;
  let deleteManyProductTagCommandHandler: DeleteManyProductTagCommandHandler;

  beforeAll(() => {
    productTagPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyProductTagCommandHandler = new DeleteManyProductTagCommandHandler(
      productTagPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having product tags of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyProductTagCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            ProductTagFixtures.any.id,
            ProductTagFixtures.any.id.toUpperCase(),
          ]);

          productTagPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ProductTagFixtures.any,
          ]);

          result =
            await deleteManyProductTagCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTagPersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            productTagPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ProductTagFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call productTagPersistenceOutputPort.deleteMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.deleteMany,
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
          result = await deleteManyProductTagCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productTagPersistenceOutputPort', () => {
          expect(
            productTagPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            productTagPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyProductTagCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([ProductTagFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a product tag identifier that is not a UUID',
        buildCommandFixture([ProductTagFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyProductTagCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyProductTagCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call productTagPersistenceOutputPort', () => {
            expect(
              productTagPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              productTagPersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a ProductTagNotFoundError', () => {
            expect(result).toStrictEqual(new ProductTagNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no product tag of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTagPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ProductTagFixtures.any,
          ]);

          try {
            await deleteManyProductTagCommandHandler.handle(
              buildCommandFixture([
                ProductTagFixtures.any.id,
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

        it('should not call productTagPersistenceOutputPort.deleteMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ProductTagNotFoundError', () => {
          expect(result).toStrictEqual(new ProductTagNotFoundError());
        });
      });
    });
  });
});

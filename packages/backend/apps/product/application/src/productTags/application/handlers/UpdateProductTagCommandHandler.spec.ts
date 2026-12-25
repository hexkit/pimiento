import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { ProductTagFixtures } from '../fixtures/ProductTagFixtures.js';
import { ProductTagNotFoundError } from '../models/ProductTagNotFoundError.js';
import { UpdateProductTagCommand } from '../models/UpdateProductTagCommand.js';
import { type ProductTagPersistenceOutputPort } from '../ports/ProductTagPersistenceOutputPort.js';
import { UpdateProductTagCommandHandler } from './UpdateProductTagCommandHandler.js';

describe(UpdateProductTagCommandHandler, () => {
  let productTagPersistenceOutputPortMock: Mocked<ProductTagPersistenceOutputPort>;
  let updateProductTagCommandHandler: UpdateProductTagCommandHandler;

  beforeAll(() => {
    productTagPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateProductTagCommandHandler = new UpdateProductTagCommandHandler(
      productTagPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateProductTagCommand]>([
      [
        'a malformed id',
        new UpdateProductTagCommand({
          id: 'not-a-uuid',
          storeId: ProductTagFixtures.any.storeId,
          value: 'Sale',
        }),
      ],
      [
        'a malformed store id',
        new UpdateProductTagCommand({
          id: ProductTagFixtures.any.id,
          storeId: 'not-a-uuid',
          value: 'Sale',
        }),
      ],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdateProductTagCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateProductTagCommandHandler.handle(commandFixture);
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

          it('should not call productTagPersistenceOutputPort.update()', () => {
            expect(
              productTagPersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a command with an empty value', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductTagCommandHandler.handle(
              new UpdateProductTagCommand({
                id: ProductTagFixtures.any.id,
                storeId: ProductTagFixtures.any.storeId,
                value: '',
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

        it('should not call productTagPersistenceOutputPort.update()', () => {
          expect(
            productTagPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a command with well-formed ids', () => {
      let commandFixture: UpdateProductTagCommand;

      beforeAll(() => {
        commandFixture = new UpdateProductTagCommand({
          id: ProductTagFixtures.any.id,
          storeId: ProductTagFixtures.any.storeId,
          value: 'Sale',
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await updateProductTagCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTagPersistenceOutputPort.update()', () => {
          expect(
            productTagPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and productTagPersistenceOutputPort.update() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          productTagPersistenceOutputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateProductTagCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

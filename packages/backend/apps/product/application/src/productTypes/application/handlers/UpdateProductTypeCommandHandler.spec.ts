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
import { ProductTypeFixtures } from '../fixtures/ProductTypeFixtures.js';
import { ProductTypeNotFoundError } from '../models/ProductTypeNotFoundError.js';
import { UpdateProductTypeCommand } from '../models/UpdateProductTypeCommand.js';
import { type ProductTypePersistenceOutputPort } from '../ports/ProductTypePersistenceOutputPort.js';
import { UpdateProductTypeCommandHandler } from './UpdateProductTypeCommandHandler.js';

describe(UpdateProductTypeCommandHandler, () => {
  let productTypePersistenceOutputPortMock: Mocked<ProductTypePersistenceOutputPort>;
  let updateProductTypeCommandHandler: UpdateProductTypeCommandHandler;

  beforeAll(() => {
    productTypePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateProductTypeCommandHandler = new UpdateProductTypeCommandHandler(
      productTypePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateProductTypeCommand]>([
      [
        'a malformed id',
        new UpdateProductTypeCommand({
          id: 'not-a-uuid',
          storeId: ProductTypeFixtures.any.storeId,
          value: 'Trousers',
        }),
      ],
      [
        'a malformed store id',
        new UpdateProductTypeCommand({
          id: ProductTypeFixtures.any.id,
          storeId: 'not-a-uuid',
          value: 'Trousers',
        }),
      ],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdateProductTypeCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateProductTypeCommandHandler.handle(commandFixture);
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

          it('should not call productTypePersistenceOutputPort.update()', () => {
            expect(
              productTypePersistenceOutputPortMock.update,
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
            await updateProductTypeCommandHandler.handle(
              new UpdateProductTypeCommand({
                id: ProductTypeFixtures.any.id,
                storeId: ProductTypeFixtures.any.storeId,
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

        it('should not call productTypePersistenceOutputPort.update()', () => {
          expect(
            productTypePersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a command with well-formed ids', () => {
      let commandFixture: UpdateProductTypeCommand;

      beforeAll(() => {
        commandFixture = new UpdateProductTypeCommand({
          id: ProductTypeFixtures.any.id,
          storeId: ProductTypeFixtures.any.storeId,
          value: 'Trousers',
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await updateProductTypeCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypePersistenceOutputPort.update()', () => {
          expect(
            productTypePersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and productTypePersistenceOutputPort.update() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          productTypePersistenceOutputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateProductTypeCommandHandler.handle(commandFixture);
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

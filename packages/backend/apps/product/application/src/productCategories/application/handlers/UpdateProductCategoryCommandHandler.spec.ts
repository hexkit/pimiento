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
import { UpdateProductCategoryCommandFixtures } from '../fixtures/UpdateProductCategoryCommandFixtures.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import { UpdateProductCategoryCommand } from '../models/UpdateProductCategoryCommand.js';
import { type ProductCategoryPersistenceOutputPort } from '../ports/ProductCategoryPersistenceOutputPort.js';
import { UpdateProductCategoryCommandHandler } from './UpdateProductCategoryCommandHandler.js';

const COMMAND_FIXTURE: Readonly<UpdateProductCategoryCommand> = {
  ...UpdateProductCategoryCommandFixtures.withNoChanges,
  name: 'Clothes',
};

describe(UpdateProductCategoryCommandHandler, () => {
  let productCategoryPersistenceOutputPortMock: Mocked<ProductCategoryPersistenceOutputPort>;
  let updateProductCategoryCommandHandler: UpdateProductCategoryCommandHandler;

  beforeAll(() => {
    productCategoryPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateProductCategoryCommandHandler =
      new UpdateProductCategoryCommandHandler(
        productCategoryPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductCategoryCommandHandler.handle(
              new UpdateProductCategoryCommand({
                ...COMMAND_FIXTURE,
                id: 'not-a-uuid',
              }),
            );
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

        it('should not call productCategoryPersistenceOutputPort.update()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductCategoryCommandHandler.handle(
              new UpdateProductCategoryCommand({
                ...COMMAND_FIXTURE,
                storeId: 'not-a-uuid',
              }),
            );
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

        it('should not call productCategoryPersistenceOutputPort.update()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty name', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductCategoryCommandHandler.handle(
              new UpdateProductCategoryCommand({
                ...COMMAND_FIXTURE,
                name: '',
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

        it('should not call productCategoryPersistenceOutputPort.update()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed parent id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductCategoryCommandHandler.handle(
              new UpdateProductCategoryCommand({
                ...COMMAND_FIXTURE,
                parentCategoryId: 'not-a-uuid',
              }),
            );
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

        it('should not call productCategoryPersistenceOutputPort.update()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having valid changes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await updateProductCategoryCommandHandler.handle(COMMAND_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryPersistenceOutputPort.update()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(COMMAND_FIXTURE);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

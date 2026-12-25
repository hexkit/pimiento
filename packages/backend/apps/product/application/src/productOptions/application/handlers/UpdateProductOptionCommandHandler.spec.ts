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
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { ProductOptionNotFoundError } from '../models/ProductOptionNotFoundError.js';
import { UpdateProductOptionCommand } from '../models/UpdateProductOptionCommand.js';
import { type ProductOptionPersistenceOutputPort } from '../ports/ProductOptionPersistenceOutputPort.js';
import { UpdateProductOptionCommandHandler } from './UpdateProductOptionCommandHandler.js';

const COMMAND_FIXTURE: Readonly<UpdateProductOptionCommand> = {
  id: ProductOptionFixtures.any.id,
  storeId: ProductOptionFixtures.any.storeId,
  title: 'Size',
  values: [
    { id: '71000000-0000-4000-8000-000000000001', value: 'S' },
    { id: undefined, value: 'M' },
  ],
};

describe(UpdateProductOptionCommandHandler, () => {
  let productOptionPersistenceOutputPortMock: Mocked<ProductOptionPersistenceOutputPort>;
  let updateProductOptionCommandHandler: UpdateProductOptionCommandHandler;

  beforeAll(() => {
    productOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateProductOptionCommandHandler = new UpdateProductOptionCommandHandler(
      productOptionPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductOptionCommandHandler.handle(
              new UpdateProductOptionCommand({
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

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call productOptionPersistenceOutputPort.update()', () => {
          expect(
            productOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductOptionCommandHandler.handle(
              new UpdateProductOptionCommand({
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

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call productOptionPersistenceOutputPort.update()', () => {
          expect(
            productOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty title', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductOptionCommandHandler.handle(
              new UpdateProductOptionCommand({ ...COMMAND_FIXTURE, title: '' }),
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

        it('should not call productOptionPersistenceOutputPort.update()', () => {
          expect(
            productOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having repeated values', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductOptionCommandHandler.handle(
              new UpdateProductOptionCommand({
                ...COMMAND_FIXTURE,
                values: [
                  { id: undefined, value: 'S' },
                  { id: undefined, value: 'S' },
                ],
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

        it('should not call productOptionPersistenceOutputPort.update()', () => {
          expect(
            productOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed value id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateProductOptionCommandHandler.handle(
              new UpdateProductOptionCommand({
                ...COMMAND_FIXTURE,
                values: [{ id: 'not-a-uuid', value: 'S' }],
              }),
            );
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

        it('should not call productOptionPersistenceOutputPort.update()', () => {
          expect(
            productOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having valid changes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await updateProductOptionCommandHandler.handle(COMMAND_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionPersistenceOutputPort.update()', () => {
          expect(
            productOptionPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(COMMAND_FIXTURE);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

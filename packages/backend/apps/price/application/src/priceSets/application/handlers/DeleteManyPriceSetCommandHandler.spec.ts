import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { PriceSetFixtures } from '../fixtures/PriceSetFixtures.js';
import { DeleteManyPriceSetCommand } from '../models/DeleteManyPriceSetCommand.js';
import { type PriceSetPersistenceOutputPort } from '../ports/PriceSetPersistenceOutputPort.js';
import { DeleteManyPriceSetCommandHandler } from './DeleteManyPriceSetCommandHandler.js';

describe(DeleteManyPriceSetCommandHandler, () => {
  let priceSetPersistenceOutputPortMock: Mocked<PriceSetPersistenceOutputPort>;
  let deleteManyPriceSetCommandHandler: DeleteManyPriceSetCommandHandler;

  beforeAll(() => {
    priceSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyPriceSetCommandHandler = new DeleteManyPriceSetCommandHandler(
      priceSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having no price sets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await deleteManyPriceSetCommandHandler.handle(
            new DeleteManyPriceSetCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceSetPersistenceOutputPort.deleteMany()', () => {
          expect(
            priceSetPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having price sets', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyPriceSetCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = new DeleteManyPriceSetCommand([
            PriceSetFixtures.any.id,
          ]);

          result =
            await deleteManyPriceSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceSetPersistenceOutputPort.deleteMany()', () => {
          expect(
            priceSetPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

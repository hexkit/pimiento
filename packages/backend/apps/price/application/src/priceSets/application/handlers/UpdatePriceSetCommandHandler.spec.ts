import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { UpdatePriceSetCommandFixtures } from '../fixtures/UpdatePriceSetCommandFixtures.js';
import { PriceInvalidError } from '../models/PriceInvalidError.js';
import { type UpdatePriceSetCommand } from '../models/UpdatePriceSetCommand.js';
import { type PriceSetPersistenceOutputPort } from '../ports/PriceSetPersistenceOutputPort.js';
import { UpdatePriceSetCommandHandler } from './UpdatePriceSetCommandHandler.js';

describe(UpdatePriceSetCommandHandler, () => {
  let priceSetPersistenceOutputPortMock: Mocked<PriceSetPersistenceOutputPort>;
  let updatePriceSetCommandHandler: UpdatePriceSetCommandHandler;

  beforeAll(() => {
    priceSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updatePriceSetCommandHandler = new UpdatePriceSetCommandHandler(
      priceSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having an invalid price', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updatePriceSetCommandHandler.handle(
              UpdatePriceSetCommandFixtures.withPriceWithValueNegative,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PriceInvalidError', () => {
          expect(thrown).toBeInstanceOf(PriceInvalidError);
        });

        it('should not call priceSetPersistenceOutputPort.update()', () => {
          expect(
            priceSetPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having valid prices', () => {
      describe('when called', () => {
        let commandFixture: UpdatePriceSetCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = UpdatePriceSetCommandFixtures.any;

          result = await updatePriceSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceSetPersistenceOutputPort.update()', () => {
          expect(
            priceSetPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

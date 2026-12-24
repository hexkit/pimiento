import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CreateManyPriceSetCommandFixtures } from '../fixtures/CreateManyPriceSetCommandFixtures.js';
import { type CreateManyPriceSetCommand } from '../models/CreateManyPriceSetCommand.js';
import { PriceInvalidError } from '../models/PriceInvalidError.js';
import { type PriceSetPersistenceOutputPort } from '../ports/PriceSetPersistenceOutputPort.js';
import { CreateManyPriceSetCommandHandler } from './CreateManyPriceSetCommandHandler.js';

describe(CreateManyPriceSetCommandHandler, () => {
  let priceSetPersistenceOutputPortMock: Mocked<PriceSetPersistenceOutputPort>;
  let createManyPriceSetCommandHandler: CreateManyPriceSetCommandHandler;

  beforeAll(() => {
    priceSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyPriceSetCommandHandler = new CreateManyPriceSetCommandHandler(
      priceSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having no price sets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyPriceSetCommandHandler.handle(
            CreateManyPriceSetCommandFixtures.withNoPriceSets,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceSetPersistenceOutputPort.createMany()', () => {
          expect(
            priceSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a price set with an invalid price', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyPriceSetCommandHandler.handle(
              CreateManyPriceSetCommandFixtures.withPriceWithValueNegative,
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

        it('should not call priceSetPersistenceOutputPort.createMany()', () => {
          expect(
            priceSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having price sets with valid prices', () => {
      describe('when called', () => {
        let commandFixture: CreateManyPriceSetCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = CreateManyPriceSetCommandFixtures.any;

          result =
            await createManyPriceSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceSetPersistenceOutputPort.createMany()', () => {
          expect(
            priceSetPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

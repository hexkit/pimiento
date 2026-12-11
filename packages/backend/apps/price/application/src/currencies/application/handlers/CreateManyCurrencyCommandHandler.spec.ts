import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.js';
import { CreateManyCurrencyCommand } from '../models/CreateManyCurrencyCommand.js';
import { CurrencyInvalidError } from '../models/CurrencyInvalidError.js';
import { type CurrencyPersistenceOutputPort } from '../ports/CurrencyPersistenceOutputPort.js';
import { CreateManyCurrencyCommandHandler } from './CreateManyCurrencyCommandHandler.js';

describe(CreateManyCurrencyCommandHandler, () => {
  let createManyCurrencyCommandHandler: CreateManyCurrencyCommandHandler;
  let currencyPersistenceOutputPortMock: Mocked<CurrencyPersistenceOutputPort>;

  beforeAll(() => {
    currencyPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findByCodes: vitest.fn(),
      findById: vitest.fn(),
      update: vitest.fn(),
    };

    createManyCurrencyCommandHandler = new CreateManyCurrencyCommandHandler(
      currencyPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a code isValidCode rejects', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([
            CurrencyFixtures.withEmptyCode,
          ]);

          try {
            await createManyCurrencyCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw CurrencyInvalidError', () => {
          expect(thrown).toBeInstanceOf(CurrencyInvalidError);
        });

        it('should not call currencyPersistenceOutputPort.createMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a later currency whose code isValidCode rejects', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([
            CurrencyFixtures.any,
            CurrencyFixtures.withEmptyCode,
          ]);

          try {
            await createManyCurrencyCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw CurrencyInvalidError', () => {
          expect(thrown).toBeInstanceOf(CurrencyInvalidError);
        });

        it('should not call currencyPersistenceOutputPort.createMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a decimal digit count isValidDecimalDigits rejects', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([
            CurrencyFixtures.withDecimalDigitsAboveMaximum,
          ]);

          try {
            await createManyCurrencyCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw CurrencyInvalidError', () => {
          expect(thrown).toBeInstanceOf(CurrencyInvalidError);
        });

        it('should not call currencyPersistenceOutputPort.createMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having currencies isValidCode and isValidDecimalDigits accept', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([
            CurrencyFixtures.any,
            CurrencyFixtures.euro,
          ]);

          result =
            await createManyCurrencyCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.createMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the port rejects', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let portErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([
            CurrencyFixtures.any,
          ]);
          portErrorFixture = new Error('port rejected');

          currencyPersistenceOutputPortMock.createMany.mockRejectedValueOnce(
            portErrorFixture,
          );

          try {
            await createManyCurrencyCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.createMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should reject with the port error', () => {
          expect(thrown).toBe(portErrorFixture);
        });
      });
    });

    describe('having no currencies', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = new CreateManyCurrencyCommand([]);

          result =
            await createManyCurrencyCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.createMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

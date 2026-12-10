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
import { DeleteCurrencyCommand } from '../models/DeleteCurrencyCommand.js';
import { type CurrencyPersistenceOutputPort } from '../ports/CurrencyPersistenceOutputPort.js';
import { DeleteCurrencyCommandHandler } from './DeleteCurrencyCommandHandler.js';

describe(DeleteCurrencyCommandHandler, () => {
  let currencyPersistenceOutputPortMock: Mocked<CurrencyPersistenceOutputPort>;
  let deleteCurrencyCommandHandler: DeleteCurrencyCommandHandler;

  beforeAll(() => {
    currencyPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findByCodes: vitest.fn(),
      findById: vitest.fn(),
      update: vitest.fn(),
    };

    deleteCurrencyCommandHandler = new DeleteCurrencyCommandHandler(
      currencyPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let commandFixture: DeleteCurrencyCommand;
      let result: unknown;

      beforeAll(async () => {
        commandFixture = new DeleteCurrencyCommand(CurrencyFixtures.any.id);

        result = await deleteCurrencyCommandHandler.handle(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currencyPersistenceOutputPort.delete()', () => {
        expect(
          currencyPersistenceOutputPortMock.delete,
        ).toHaveBeenCalledExactlyOnceWith(commandFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and the port rejects', () => {
      let commandFixture: DeleteCurrencyCommand;
      let portErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        commandFixture = new DeleteCurrencyCommand(CurrencyFixtures.any.id);
        portErrorFixture = new Error('port rejected');

        currencyPersistenceOutputPortMock.delete.mockRejectedValueOnce(
          portErrorFixture,
        );

        try {
          await deleteCurrencyCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the port error', () => {
        expect(thrown).toBe(portErrorFixture);
      });
    });
  });
});

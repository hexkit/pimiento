import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  type MockInstance,
  vitest,
} from 'vitest';

import { CurrencyService } from '../../domain/services/CurrencyService.js';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.js';
import { CurrencyFindQuery } from '../models/CurrencyFindQuery.js';
import { CurrencyInvalidError } from '../models/CurrencyInvalidError.js';
import { type CurrencyToUpdate } from '../models/CurrencyToUpdate.js';
import { UpdateCurrencyCommand } from '../models/UpdateCurrencyCommand.js';
import { type CurrencyPersistenceOutputPort } from '../ports/CurrencyPersistenceOutputPort.js';
import { UpdateCurrencyCommandHandler } from './UpdateCurrencyCommandHandler.js';

function toUpdateCurrencyCommand(
  currency: CurrencyToUpdate,
): UpdateCurrencyCommand {
  return new UpdateCurrencyCommand(
    new CurrencyFindQuery({
      filters: {
        codes: [currency.code],
      },
    }),
    currency,
  );
}

describe(UpdateCurrencyCommandHandler, () => {
  let currencyPersistenceOutputPortMock: Mocked<CurrencyPersistenceOutputPort>;
  let isValidCodeSpy: MockInstance<(code: string) => boolean>;
  let updateCurrencyCommandHandler: UpdateCurrencyCommandHandler;

  beforeAll(() => {
    isValidCodeSpy = vitest.spyOn(CurrencyService.prototype, 'isValidCode');
    currencyPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateCurrencyCommandHandler = new UpdateCurrencyCommandHandler(
      currencyPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    isValidCodeSpy.mockRestore();
  });

  describe('.handle', () => {
    describe('having a decimal digit count isValidDecimalDigits rejects', () => {
      describe('when called', () => {
        let commandFixture: UpdateCurrencyCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = toUpdateCurrencyCommand(
            CurrencyFixtures.withDecimalDigitsAboveMaximumToUpdate,
          );

          try {
            await updateCurrencyCommandHandler.handle(commandFixture);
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

        it('should not call CurrencyService.isValidCode()', () => {
          expect(isValidCodeSpy).not.toHaveBeenCalled();
        });

        it('should not call currencyPersistenceOutputPort.update()', () => {
          expect(
            currencyPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no decimal digit count', () => {
      describe('when called', () => {
        let commandFixture: UpdateCurrencyCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = toUpdateCurrencyCommand(
            CurrencyFixtures.withOnlyNameToUpdate,
          );

          result = await updateCurrencyCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call CurrencyService.isValidCode()', () => {
          expect(isValidCodeSpy).not.toHaveBeenCalled();
        });

        it('should call currencyPersistenceOutputPort.update()', () => {
          expect(
            currencyPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('when called', () => {
      let commandFixture: UpdateCurrencyCommand;
      let result: unknown;

      beforeAll(async () => {
        commandFixture = toUpdateCurrencyCommand(
          CurrencyFixtures.withSubmittedValuesToUpdate,
        );

        result = await updateCurrencyCommandHandler.handle(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call CurrencyService.isValidCode()', () => {
        expect(isValidCodeSpy).not.toHaveBeenCalled();
      });

      it('should call currencyPersistenceOutputPort.update()', () => {
        expect(
          currencyPersistenceOutputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith(commandFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and the port rejects', () => {
      let commandFixture: UpdateCurrencyCommand;
      let portErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        commandFixture = toUpdateCurrencyCommand(
          CurrencyFixtures.withSubmittedValuesToUpdate,
        );
        portErrorFixture = new Error('port rejected');

        currencyPersistenceOutputPortMock.update.mockRejectedValueOnce(
          portErrorFixture,
        );

        try {
          await updateCurrencyCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call CurrencyService.isValidCode()', () => {
        expect(isValidCodeSpy).not.toHaveBeenCalled();
      });

      it('should reject with the port error', () => {
        expect(thrown).toBe(portErrorFixture);
      });
    });
  });
});

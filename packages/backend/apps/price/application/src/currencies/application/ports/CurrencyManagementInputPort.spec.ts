import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { type Currency } from '../../domain/models/Currency.js';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.js';
import { CreateManyCurrencyCommand } from '../models/CreateManyCurrencyCommand.js';
import { CurrencyFindQuery } from '../models/CurrencyFindQuery.js';
import { CurrencyInvalidError } from '../models/CurrencyInvalidError.js';
import { type CurrencyToUpdate } from '../models/CurrencyToUpdate.js';
import { DeleteCurrencyCommand } from '../models/DeleteCurrencyCommand.js';
import { UpdateCurrencyCommand } from '../models/UpdateCurrencyCommand.js';
import { type UuidV4Generator } from '../services/UuidV4Generator.js';
import { CurrencyManagementInputPort } from './CurrencyManagementInputPort.js';

function toUpdateCurrencyCommand(
  currency: CurrencyToUpdate,
): UpdateCurrencyCommand {
  return new UpdateCurrencyCommand(
    new CurrencyFindQuery({
      codes: [currency.code],
    }),
    currency,
  );
}

describe(CurrencyManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let currencyManagementInputPort: CurrencyManagementInputPort;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    currencyManagementInputPort = new CurrencyManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having an empty symbol', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.createMany([
              CurrencyFixtures.withEmptySymbolToCreate,
            ]);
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

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty native symbol', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.createMany([
              CurrencyFixtures.withEmptyNativeSymbolToCreate,
            ]);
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

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty name', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.createMany([
              CurrencyFixtures.withEmptyNameToCreate,
            ]);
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

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a currency with an empty symbol after a valid currency', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.createMany([
              CurrencyFixtures.withSubmittedValuesToCreate,
              CurrencyFixtures.withEmptySymbolToCreate,
            ]);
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

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a negative decimal digit count', () => {
      describe('when called', () => {
        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            CurrencyFixtures.any.id,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          await currencyManagementInputPort.createMany([
            CurrencyFixtures.withDecimalDigitsNegativeToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([
              {
                code: CurrencyFixtures.withDecimalDigitsNegativeToCreate.code,
                decimal_digits:
                  CurrencyFixtures.withDecimalDigitsNegativeToCreate
                    .decimal_digits,
                id: CurrencyFixtures.any.id,
                name: CurrencyFixtures.withDecimalDigitsNegativeToCreate.name,
                native_symbol:
                  CurrencyFixtures.withDecimalDigitsNegativeToCreate
                    .native_symbol,
                symbol:
                  CurrencyFixtures.withDecimalDigitsNegativeToCreate.symbol,
              },
            ]),
          );
        });
      });
    });

    describe('having a decimal digit count above the maximum', () => {
      describe('when called', () => {
        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            CurrencyFixtures.any.id,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          await currencyManagementInputPort.createMany([
            CurrencyFixtures.withDecimalDigitsAboveMaximumToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([
              {
                code: CurrencyFixtures.withDecimalDigitsAboveMaximumToCreate
                  .code,
                decimal_digits:
                  CurrencyFixtures.withDecimalDigitsAboveMaximumToCreate
                    .decimal_digits,
                id: CurrencyFixtures.any.id,
                name: CurrencyFixtures.withDecimalDigitsAboveMaximumToCreate
                  .name,
                native_symbol:
                  CurrencyFixtures.withDecimalDigitsAboveMaximumToCreate
                    .native_symbol,
                symbol:
                  CurrencyFixtures.withDecimalDigitsAboveMaximumToCreate.symbol,
              },
            ]),
          );
        });
      });
    });

    describe('having a fractional decimal digit count', () => {
      describe('when called', () => {
        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            CurrencyFixtures.any.id,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          await currencyManagementInputPort.createMany([
            CurrencyFixtures.withDecimalDigitsFractionalToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([
              {
                code: CurrencyFixtures.withDecimalDigitsFractionalToCreate.code,
                decimal_digits:
                  CurrencyFixtures.withDecimalDigitsFractionalToCreate
                    .decimal_digits,
                id: CurrencyFixtures.any.id,
                name: CurrencyFixtures.withDecimalDigitsFractionalToCreate.name,
                native_symbol:
                  CurrencyFixtures.withDecimalDigitsFractionalToCreate
                    .native_symbol,
                symbol:
                  CurrencyFixtures.withDecimalDigitsFractionalToCreate.symbol,
              },
            ]),
          );
        });
      });
    });

    describe('having a currency', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let createManyPromise: Promise<Currency[]> | undefined;
        let currenciesFixture: Currency[];
        let currencyFixture: Currency;
        let resolveCommand: (() => void) | undefined;
        let result: unknown;

        beforeAll(() => {
          currencyFixture = CurrencyFixtures.any;
          currenciesFixture = [currencyFixture];
          commandFixture = new CreateManyCurrencyCommand([currencyFixture]);

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          uuidV4GeneratorMock.generate.mockReturnValueOnce(currencyFixture.id);
          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          createManyPromise = currencyManagementInputPort.createMany([
            CurrencyFixtures.withSubmittedValuesToCreate,
          ]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise;
          vitest.clearAllMocks();
        });

        it('should generate one id', () => {
          expect(
            uuidV4GeneratorMock.generate,
          ).toHaveBeenCalledExactlyOnceWith();
        });

        it('should send a CreateManyCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await createManyPromise;
        });

        it('should find the currency by code', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [currencyFixture.code],
            }),
          );
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });

      describe('when called, and the following read returns no currencies', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            CurrencyFixtures.any.id,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await currencyManagementInputPort.createMany([
            CurrencyFixtures.withSubmittedValuesToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no currencies', () => {
          expect(result).toStrictEqual([]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new CurrencyInvalidError();

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            CurrencyFixtures.any.id,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await currencyManagementInputPort.createMany([
              CurrencyFixtures.withSubmittedValuesToCreate,
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the query bus rejects', () => {
        let createManyPromise: Promise<Currency[]> | undefined;
        let queryErrorFixture: Error;
        let resolveCommand: (() => void) | undefined;
        let thrown: unknown;

        beforeAll(() => {
          queryErrorFixture = new Error('query bus rejected');

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            CurrencyFixtures.any.id,
          );
          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockRejectedValueOnce(queryErrorFixture);

          createManyPromise = currencyManagementInputPort.createMany([
            CurrencyFixtures.withSubmittedValuesToCreate,
          ]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise?.catch((): undefined => undefined);
          vitest.clearAllMocks();
        });

        it('should reject with the query error after the command succeeds', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();

          try {
            await createManyPromise;
          } catch (error: unknown) {
            thrown = error;
          }

          expect(thrown).toBe(queryErrorFixture);
        });
      });
    });

    describe('having currencies', () => {
      describe('when called', () => {
        let commandFixture: CreateManyCurrencyCommand;
        let createManyPromise: Promise<Currency[]> | undefined;
        let currenciesFixture: Currency[];
        let euroFixture: Currency;
        let resolveCommand: (() => void) | undefined;
        let result: unknown;
        let usdFixture: Currency;

        beforeAll(() => {
          usdFixture = CurrencyFixtures.any;
          euroFixture = CurrencyFixtures.euro;
          currenciesFixture = [usdFixture, euroFixture];
          commandFixture = new CreateManyCurrencyCommand([
            usdFixture,
            euroFixture,
          ]);

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(usdFixture.id)
            .mockReturnValueOnce(euroFixture.id);
          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          createManyPromise = currencyManagementInputPort.createMany([
            CurrencyFixtures.withSubmittedValuesToCreate,
            CurrencyFixtures.euroToCreate,
          ]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise;
          vitest.clearAllMocks();
        });

        it('should generate one id per currency', () => {
          expect(uuidV4GeneratorMock.generate).toHaveBeenCalledTimes(2);
        });

        it('should send a CreateManyCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await createManyPromise;
        });

        it('should find the currencies by code', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [usdFixture.code, euroFixture.code],
            }),
          );
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having no currencies', () => {
      describe('when called', () => {
        let createManyPromise: Promise<Currency[]> | undefined;
        let currenciesFixture: Currency[];
        let resolveCommand: (() => void) | undefined;
        let result: unknown;

        beforeAll(() => {
          currenciesFixture = [];

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          createManyPromise = currencyManagementInputPort.createMany([]);
        });

        afterAll(async () => {
          resolveCommand?.();
          await createManyPromise;
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await createManyPromise;
        });

        it('should find currencies with an empty code list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [],
            }),
          );
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having zero decimal digits', () => {
      describe('when called', () => {
        let currenciesFixture: Currency[];
        let currencyFixture: Currency;
        let result: unknown;

        beforeAll(async () => {
          currencyFixture = CurrencyFixtures.withDecimalDigitsZero;
          currenciesFixture = [currencyFixture];

          uuidV4GeneratorMock.generate.mockReturnValueOnce(currencyFixture.id);
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          result = await currencyManagementInputPort.createMany([
            CurrencyFixtures.withDecimalDigitsZeroToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyCurrencyCommand with zero decimal digits', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([currencyFixture]),
          );
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having the maximum decimal digit count', () => {
      describe('when called', () => {
        let currenciesFixture: Currency[];
        let currencyFixture: Currency;
        let result: unknown;

        beforeAll(async () => {
          currencyFixture = CurrencyFixtures.withDecimalDigitsMaximum;
          currenciesFixture = [currencyFixture];

          uuidV4GeneratorMock.generate.mockReturnValueOnce(currencyFixture.id);
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          result = await currencyManagementInputPort.createMany([
            CurrencyFixtures.withDecimalDigitsMaximumToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyCurrencyCommand with the maximum decimal digits', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([currencyFixture]),
          );
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having a code of 2693 lowercase letters', () => {
      describe('when called', () => {
        let currencyFixture: Currency;
        let result: unknown;

        beforeAll(async () => {
          currencyFixture = CurrencyFixtures.withCodeOfRejectedLength;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(currencyFixture.id);
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await currencyManagementInputPort.createMany([
            CurrencyFixtures.withCodeOfRejectedLengthToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyCurrencyCommand for that code', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyCurrencyCommand([currencyFixture]),
          );
        });

        it('should return the query result', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having an empty symbol', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.update(
              CurrencyFixtures.withEmptySymbolToUpdate,
            );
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

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty native symbol', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.update(
              CurrencyFixtures.withEmptyNativeSymbolToUpdate,
            );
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

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty name', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await currencyManagementInputPort.update(
              CurrencyFixtures.withEmptyNameToUpdate,
            );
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

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a negative decimal digit count', () => {
      describe('when called', () => {
        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          await currencyManagementInputPort.update(
            CurrencyFixtures.withDecimalDigitsNegativeToUpdate,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withDecimalDigitsNegativeToUpdate,
            ),
          );
        });
      });
    });

    describe('having a decimal digit count above the maximum', () => {
      describe('when called', () => {
        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          await currencyManagementInputPort.update(
            CurrencyFixtures.withDecimalDigitsAboveMaximumToUpdate,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withDecimalDigitsAboveMaximumToUpdate,
            ),
          );
        });
      });
    });

    describe('having a fractional decimal digit count', () => {
      describe('when called', () => {
        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          await currencyManagementInputPort.update(
            CurrencyFixtures.withDecimalDigitsFractionalToUpdate,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateCurrencyCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            toUpdateCurrencyCommand(
              CurrencyFixtures.withDecimalDigitsFractionalToUpdate,
            ),
          );
        });
      });
    });

    describe('having no values to update', () => {
      describe('when called', () => {
        let currencyFixture: Currency;
        let currencyToUpdateFixture: CurrencyToUpdate;
        let result: unknown;

        beforeAll(async () => {
          currencyFixture = CurrencyFixtures.any;
          currencyToUpdateFixture = CurrencyFixtures.withNoValuesToUpdate;

          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([currencyFixture]);

          result = await currencyManagementInputPort.update(
            currencyToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateCurrencyCommand without values', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            toUpdateCurrencyCommand(currencyToUpdateFixture),
          );
        });

        it('should find the currency by code', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [currencyFixture.code],
            }),
          );
        });

        it('should return the currency', () => {
          expect(result).toBe(currencyFixture);
        });
      });
    });

    describe('having a currency', () => {
      describe('when called', () => {
        let commandFixture: UpdateCurrencyCommand;
        let currencyFixture: Currency;
        let resolveCommand: (() => void) | undefined;
        let result: unknown;
        let updatePromise: Promise<Currency | null> | undefined;

        beforeAll(() => {
          currencyFixture = CurrencyFixtures.any;
          commandFixture = toUpdateCurrencyCommand(
            CurrencyFixtures.withSubmittedValuesToUpdate,
          );

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockResolvedValueOnce([currencyFixture]);

          updatePromise = currencyManagementInputPort.update(
            CurrencyFixtures.withSubmittedValuesToUpdate,
          );
        });

        afterAll(async () => {
          resolveCommand?.();
          await updatePromise;
          vitest.clearAllMocks();
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should send an UpdateCurrencyCommand without code', () => {
          expect(commandFixture).not.toHaveProperty('code');
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            commandFixture,
          );
        });

        it('should query only after the command completes', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();
          result = await updatePromise;
        });

        it('should find the currency by code', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [currencyFixture.code],
            }),
          );
        });

        it('should return the currency', () => {
          expect(result).toBe(currencyFixture);
        });
      });

      describe('when called, and the following read returns no currencies', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await currencyManagementInputPort.update(
            CurrencyFixtures.withSubmittedValuesToUpdate,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await currencyManagementInputPort.update(
              CurrencyFixtures.withSubmittedValuesToUpdate,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the query bus rejects', () => {
        let queryErrorFixture: Error;
        let resolveCommand: (() => void) | undefined;
        let thrown: unknown;
        let updatePromise: Promise<Currency | null> | undefined;

        beforeAll(() => {
          queryErrorFixture = new Error('query bus rejected');

          const commandGate: Promise<void> = new Promise<void>(
            (resolve: () => void): void => {
              resolveCommand = resolve;
            },
          );

          commandBusMock.send.mockReturnValueOnce(commandGate);
          queryBusMock.send.mockRejectedValueOnce(queryErrorFixture);

          updatePromise = currencyManagementInputPort.update(
            CurrencyFixtures.withSubmittedValuesToUpdate,
          );
        });

        afterAll(async () => {
          resolveCommand?.();
          await updatePromise?.catch((): undefined => undefined);
          vitest.clearAllMocks();
        });

        it('should reject with the query error after the command succeeds', async () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();

          resolveCommand?.();

          try {
            await updatePromise;
          } catch (error: unknown) {
            thrown = error;
          }

          expect(thrown).toBe(queryErrorFixture);
        });
      });
    });

    describe('having zero decimal digits', () => {
      describe('when called', () => {
        let currencyFixture: Currency;
        let currencyToUpdateFixture: CurrencyToUpdate;
        let result: unknown;

        beforeAll(async () => {
          currencyFixture = CurrencyFixtures.withDecimalDigitsZero;
          currencyToUpdateFixture =
            CurrencyFixtures.withDecimalDigitsZeroToUpdate;

          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([currencyFixture]);

          result = await currencyManagementInputPort.update(
            currencyToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateCurrencyCommand with zero decimal digits', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            toUpdateCurrencyCommand(currencyToUpdateFixture),
          );
        });

        it('should return the currency', () => {
          expect(result).toBe(currencyFixture);
        });
      });
    });

    describe('having the maximum decimal digit count', () => {
      describe('when called', () => {
        let currencyToUpdateFixture: CurrencyToUpdate;

        beforeAll(async () => {
          currencyToUpdateFixture =
            CurrencyFixtures.withDecimalDigitsMaximumToUpdate;

          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([
            CurrencyFixtures.withDecimalDigitsMaximum,
          ]);

          await currencyManagementInputPort.update(currencyToUpdateFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateCurrencyCommand with the maximum decimal digits', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            toUpdateCurrencyCommand(currencyToUpdateFixture),
          );
        });
      });
    });
  });

  describe('.delete', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        commandBusMock.send.mockResolvedValueOnce(undefined);

        result = await currencyManagementInputPort.delete(
          CurrencyFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteCurrencyCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new DeleteCurrencyCommand(CurrencyFixtures.any.id),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and the command bus rejects', () => {
      let commandErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        commandErrorFixture = new Error('command bus rejected');
        commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

        try {
          await currencyManagementInputPort.delete(CurrencyFixtures.any.id);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the command error', () => {
        expect(thrown).toBe(commandErrorFixture);
      });
    });
  });

  describe('.find', () => {
    describe('having one code', () => {
      describe('when called, and the query returns currencies', () => {
        let currenciesFixture: Currency[];
        let result: unknown;

        beforeAll(async () => {
          currenciesFixture = [CurrencyFixtures.any];
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          result = await currencyManagementInputPort.find({
            codes: [CurrencyFixtures.any.code],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CurrencyCodeFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [CurrencyFixtures.any.code],
            }),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having more than one code', () => {
      describe('when called, and the query returns currencies', () => {
        let codesFixture: string[];
        let currenciesFixture: Currency[];
        let result: unknown;

        beforeAll(async () => {
          codesFixture = [
            CurrencyFixtures.any.code,
            CurrencyFixtures.withCodeUppercase.code,
          ];
          currenciesFixture = [
            CurrencyFixtures.any,
            CurrencyFixtures.withCodeUppercase,
          ];
          queryBusMock.send.mockResolvedValueOnce(currenciesFixture);

          result = await currencyManagementInputPort.find({
            codes: codesFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CurrencyCodeFindQuery for those codes', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: codesFixture,
            }),
          );
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having no codes', () => {
      describe('when called, and the query returns no currencies', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await currencyManagementInputPort.find({});
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CurrencyCodeFindQuery without codes', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({}),
          );
        });

        it('should return no currencies', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having an uppercase code', () => {
      describe('when called, and the query returns no currencies', () => {
        let codeFixture: string;
        let result: unknown;

        beforeAll(async () => {
          codeFixture = CurrencyFixtures.withCodeUppercase.code;
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await currencyManagementInputPort.find({
            codes: [codeFixture],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CurrencyCodeFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [codeFixture],
            }),
          );
        });

        it('should return no currencies', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a code of 2693 lowercase letters', () => {
      describe('when called, and the query returns no currencies', () => {
        let codeFixture: string;
        let result: unknown;

        beforeAll(async () => {
          codeFixture = CurrencyFixtures.withCodeOfRejectedLength.code;
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await currencyManagementInputPort.find({
            codes: [codeFixture],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CurrencyCodeFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CurrencyFindQuery({
              codes: [codeFixture],
            }),
          );
        });

        it('should return no currencies', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('when called, and the query bus rejects', () => {
      let queryErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        queryErrorFixture = new Error('query bus rejected');
        queryBusMock.send.mockRejectedValueOnce(queryErrorFixture);

        try {
          await currencyManagementInputPort.find({
            codes: [CurrencyFixtures.any.code],
          });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the query error', () => {
        expect(thrown).toBe(queryErrorFixture);
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { UpdatePriceRegionCommandFixtures } from '../fixtures/UpdatePriceRegionCommandFixtures.js';
import { PriceRegionInvalidError } from '../models/PriceRegionInvalidError.js';
import { PriceRegionNotFoundError } from '../models/PriceRegionNotFoundError.js';
import { type UpdatePriceRegionCommand } from '../models/UpdatePriceRegionCommand.js';
import { type PriceRegionPersistenceOutputPort } from '../ports/PriceRegionPersistenceOutputPort.js';
import { UpdatePriceRegionCommandHandler } from './UpdatePriceRegionCommandHandler.js';

describe(UpdatePriceRegionCommandHandler, () => {
  let priceRegionPersistenceOutputPortMock: Mocked<PriceRegionPersistenceOutputPort>;
  let updatePriceRegionCommandHandler: UpdatePriceRegionCommandHandler;

  beforeAll(() => {
    priceRegionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updatePriceRegionCommandHandler = new UpdatePriceRegionCommandHandler(
      priceRegionPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<
      [string, UpdatePriceRegionCommand, string, (error: unknown) => boolean]
    >([
      [
        'a malformed id',
        UpdatePriceRegionCommandFixtures.withIdMalformed,
        'PriceRegionNotFoundError',
        (error: unknown): boolean => PriceRegionNotFoundError.is(error),
      ],
      [
        'a malformed store id',
        UpdatePriceRegionCommandFixtures.withStoreIdMalformed,
        'PriceRegionNotFoundError',
        (error: unknown): boolean => PriceRegionNotFoundError.is(error),
      ],
      [
        'an uppercase currency code',
        UpdatePriceRegionCommandFixtures.withCurrencyCodeUppercase,
        'PriceRegionInvalidError',
        (error: unknown): boolean => PriceRegionInvalidError.is(error),
      ],
      [
        'a country code that is not assigned',
        UpdatePriceRegionCommandFixtures.withCountryCodeUnassigned,
        'PriceRegionInvalidError',
        (error: unknown): boolean => PriceRegionInvalidError.is(error),
      ],
    ])(
      'having a command with %s',
      (
        _: string,
        commandFixture: UpdatePriceRegionCommand,
        errorName: string,
        isExpectedError: (error: unknown) => boolean,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updatePriceRegionCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it(`should throw a ${errorName}`, () => {
            expect(isExpectedError(thrown)).toBe(true);
          });

          it('should not call priceRegionPersistenceOutputPort.update()', () => {
            expect(
              priceRegionPersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe.each<[string, UpdatePriceRegionCommand]>([
      ['a currency code and countries', UpdatePriceRegionCommandFixtures.any],
      [
        'only a currency code',
        UpdatePriceRegionCommandFixtures.withOnlyCurrencyCode,
      ],
      ['only countries', UpdatePriceRegionCommandFixtures.withOnlyCountries],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdatePriceRegionCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            result =
              await updatePriceRegionCommandHandler.handle(commandFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionPersistenceOutputPort.update()', () => {
            expect(
              priceRegionPersistenceOutputPortMock.update,
            ).toHaveBeenCalledExactlyOnceWith(commandFixture);
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        });
      },
    );

    describe('having a valid command', () => {
      describe('when called, and priceRegionPersistenceOutputPort.update() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          priceRegionPersistenceOutputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updatePriceRegionCommandHandler.handle(
              UpdatePriceRegionCommandFixtures.any,
            );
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

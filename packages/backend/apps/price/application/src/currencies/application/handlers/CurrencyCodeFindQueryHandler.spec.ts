import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Currency } from '../../domain/models/Currency.js';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.js';
import { CurrencyFindQuery } from '../models/CurrencyFindQuery.js';
import { type CurrencyPersistenceOutputPort } from '../ports/CurrencyPersistenceOutputPort.js';
import { CurrencyCodeFindQueryHandler } from './CurrencyCodeFindQueryHandler.js';

describe(CurrencyCodeFindQueryHandler, () => {
  let currencyCodeFindQueryHandler: CurrencyCodeFindQueryHandler;
  let currencyPersistenceOutputPortMock: Mocked<CurrencyPersistenceOutputPort>;

  beforeAll(() => {
    currencyPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findByCodes: vitest.fn(),
      findById: vitest.fn(),
      update: vitest.fn(),
    };

    currencyCodeFindQueryHandler = new CurrencyCodeFindQueryHandler(
      currencyPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having one code', () => {
      describe('when called, and the port returns currencies', () => {
        let currenciesFixture: Currency[];
        let queryFixture: CurrencyFindQuery;
        let result: unknown;

        beforeAll(async () => {
          currenciesFixture = [CurrencyFixtures.any];
          queryFixture = new CurrencyFindQuery({
            codes: [CurrencyFixtures.any.code],
          });

          currencyPersistenceOutputPortMock.findByCodes.mockResolvedValueOnce(
            currenciesFixture,
          );

          result = await currencyCodeFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.findByCodes()', () => {
          expect(
            currencyPersistenceOutputPortMock.findByCodes,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having more than one code', () => {
      describe('when called, and the port returns currencies', () => {
        let currenciesFixture: Currency[];
        let queryFixture: CurrencyFindQuery;
        let result: unknown;

        beforeAll(async () => {
          currenciesFixture = [
            CurrencyFixtures.any,
            CurrencyFixtures.withCodeUppercase,
          ];
          queryFixture = new CurrencyFindQuery({
            codes: currenciesFixture.map(
              (currency: Currency): string => currency.code,
            ),
          });

          currencyPersistenceOutputPortMock.findByCodes.mockResolvedValueOnce(
            currenciesFixture,
          );

          result = await currencyCodeFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.findByCodes()', () => {
          expect(
            currencyPersistenceOutputPortMock.findByCodes,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should return the currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });

    describe('having no codes', () => {
      describe('when called, and the port returns no currencies', () => {
        let currenciesFixture: Currency[];
        let queryFixture: CurrencyFindQuery;
        let result: unknown;

        beforeAll(async () => {
          currenciesFixture = [];
          queryFixture = new CurrencyFindQuery({});

          currencyPersistenceOutputPortMock.findByCodes.mockResolvedValueOnce(
            currenciesFixture,
          );

          result = await currencyCodeFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.findByCodes()', () => {
          expect(
            currencyPersistenceOutputPortMock.findByCodes,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should return no currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });
  });
});

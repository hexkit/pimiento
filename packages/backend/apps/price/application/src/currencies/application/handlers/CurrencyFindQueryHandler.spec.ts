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
import { CurrencyFindQueryHandler } from './CurrencyFindQueryHandler.js';

describe(CurrencyFindQueryHandler, () => {
  let currencyFindQueryHandler: CurrencyFindQueryHandler;
  let currencyPersistenceOutputPortMock: Mocked<CurrencyPersistenceOutputPort>;

  beforeAll(() => {
    currencyPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    currencyFindQueryHandler = new CurrencyFindQueryHandler(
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
            filters: {
              codes: [CurrencyFixtures.any.code],
            },
          });

          currencyPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            currenciesFixture,
          );

          result = await currencyFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.findMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.findMany,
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
            filters: {
              codes: currenciesFixture.map(
                (currency: Currency): string => currency.code,
              ),
            },
          });

          currencyPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            currenciesFixture,
          );

          result = await currencyFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.findMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.findMany,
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
          queryFixture = new CurrencyFindQuery({ filters: {} });

          currencyPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            currenciesFixture,
          );

          result = await currencyFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyPersistenceOutputPort.findMany()', () => {
          expect(
            currencyPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should return no currencies', () => {
          expect(result).toBe(currenciesFixture);
        });
      });
    });
  });
});

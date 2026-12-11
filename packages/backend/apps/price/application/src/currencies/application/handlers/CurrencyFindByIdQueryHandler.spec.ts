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
import { CurrencyFindByIdQuery } from '../models/CurrencyFindByIdQuery.js';
import { type CurrencyPersistenceOutputPort } from '../ports/CurrencyPersistenceOutputPort.js';
import { CurrencyFindByIdQueryHandler } from './CurrencyFindByIdQueryHandler.js';

describe(CurrencyFindByIdQueryHandler, () => {
  let currencyFindByIdQueryHandler: CurrencyFindByIdQueryHandler;
  let currencyPersistenceOutputPortMock: Mocked<CurrencyPersistenceOutputPort>;

  beforeAll(() => {
    currencyPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findByCodes: vitest.fn(),
      findById: vitest.fn(),
      update: vitest.fn(),
    };

    currencyFindByIdQueryHandler = new CurrencyFindByIdQueryHandler(
      currencyPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('when called, and the port returns a currency', () => {
      let currencyFixture: Currency;
      let queryFixture: CurrencyFindByIdQuery;
      let result: unknown;

      beforeAll(async () => {
        currencyFixture = CurrencyFixtures.any;
        queryFixture = new CurrencyFindByIdQuery(currencyFixture.id);

        currencyPersistenceOutputPortMock.findById.mockResolvedValueOnce(
          currencyFixture,
        );

        result = await currencyFindByIdQueryHandler.handle(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currencyPersistenceOutputPort.findById()', () => {
        expect(
          currencyPersistenceOutputPortMock.findById,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return the currency', () => {
        expect(result).toBe(currencyFixture);
      });
    });

    describe('when called, and the port returns null', () => {
      let queryFixture: CurrencyFindByIdQuery;
      let result: unknown;

      beforeAll(async () => {
        queryFixture = new CurrencyFindByIdQuery(CurrencyFixtures.any.id);

        currencyPersistenceOutputPortMock.findById.mockResolvedValueOnce(null);

        result = await currencyFindByIdQueryHandler.handle(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currencyPersistenceOutputPort.findById()', () => {
        expect(
          currencyPersistenceOutputPortMock.findById,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });
});

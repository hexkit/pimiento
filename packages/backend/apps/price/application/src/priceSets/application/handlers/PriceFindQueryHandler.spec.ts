import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Price } from '../../domain/models/Price.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { PriceFindQuery } from '../models/PriceFindQuery.js';
import { type PricePersistenceOutputPort } from '../ports/PricePersistenceOutputPort.js';
import { PriceFindQueryHandler } from './PriceFindQueryHandler.js';

describe(PriceFindQueryHandler, () => {
  let pricePersistenceOutputPortMock: Mocked<PricePersistenceOutputPort>;
  let priceFindQueryHandler: PriceFindQueryHandler;

  beforeAll(() => {
    pricePersistenceOutputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    priceFindQueryHandler = new PriceFindQueryHandler(
      pricePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let pricesFixture: Price[];
      let queryFixture: PriceFindQuery;
      let result: unknown;

      beforeAll(async () => {
        pricesFixture = [PriceFixtures.any];
        queryFixture = new PriceFindQuery({
          filters: { priceSetIds: [PriceFixtures.any.priceSetId] },
        });

        pricePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
          pricesFixture,
        );

        result = await priceFindQueryHandler.handle(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call pricePersistenceOutputPort.findMany()', () => {
        expect(
          pricePersistenceOutputPortMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return the prices', () => {
        expect(result).toBe(pricesFixture);
      });
    });
  });
});

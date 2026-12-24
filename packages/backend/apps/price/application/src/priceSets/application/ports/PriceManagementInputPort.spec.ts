import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type QueryBus } from '@inversifyjs/framework-cqrs';

import { type Price } from '../../domain/models/Price.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { PriceFindQuery } from '../models/PriceFindQuery.js';
import { PriceManagementInputPort } from './PriceManagementInputPort.js';

describe(PriceManagementInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let priceManagementInputPort: PriceManagementInputPort;

  beforeAll(() => {
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };

    priceManagementInputPort = new PriceManagementInputPort(queryBusMock);
  });

  describe('.findMany', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let pricesFixture: Price[];
        let propertiesFixture: PriceFindQuery;
        let result: unknown;

        beforeAll(async () => {
          pricesFixture = [PriceFixtures.any];
          propertiesFixture = new PriceFindQuery({
            filters: { priceSetIds: [PriceFixtures.any.priceSetId] },
          });

          queryBusMock.send.mockResolvedValueOnce(pricesFixture);

          result = await priceManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the PriceFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the prices', () => {
          expect(result).toBe(pricesFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: PriceFindQuery;

      beforeAll(() => {
        propertiesFixture = new PriceFindQuery({
          filters: { priceSetIds: [PriceFixtures.any.priceSetId] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([PriceFixtures.any]);

          result = await priceManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the PriceFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(PriceFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await priceManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});

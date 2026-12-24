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

import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';
import { PriceRegionCountryFixtures } from '../fixtures/PriceRegionCountryFixtures.js';
import { PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';
import { PriceRegionCountryManagementInputPort } from './PriceRegionCountryManagementInputPort.js';

describe(PriceRegionCountryManagementInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let priceRegionCountryManagementInputPort: PriceRegionCountryManagementInputPort;

  beforeAll(() => {
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };

    priceRegionCountryManagementInputPort =
      new PriceRegionCountryManagementInputPort(queryBusMock);
  });

  describe('.findMany', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let priceRegionCountriesFixture: PriceRegionCountry[];
        let propertiesFixture: PriceRegionCountryFindQuery;
        let result: unknown;

        beforeAll(async () => {
          priceRegionCountriesFixture = [PriceRegionCountryFixtures.any];
          propertiesFixture = new PriceRegionCountryFindQuery({
            filters: { regionIds: [PriceRegionCountryFixtures.any.regionId] },
          });

          queryBusMock.send.mockResolvedValueOnce(priceRegionCountriesFixture);

          result =
            await priceRegionCountryManagementInputPort.findMany(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the PriceRegionCountryFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the price region countries', () => {
          expect(result).toBe(priceRegionCountriesFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: PriceRegionCountryFindQuery;

      beforeAll(() => {
        propertiesFixture = new PriceRegionCountryFindQuery({
          filters: { regionIds: [PriceRegionCountryFixtures.any.regionId] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            PriceRegionCountryFixtures.any,
          ]);

          result =
            await priceRegionCountryManagementInputPort.findOne(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the PriceRegionCountryFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(PriceRegionCountryFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await priceRegionCountryManagementInputPort.findOne(
              propertiesFixture,
            );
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

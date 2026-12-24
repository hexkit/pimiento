import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type PriceSet } from '../../domain/models/PriceSet.js';
import { PriceSetFixtures } from '../fixtures/PriceSetFixtures.js';
import { PriceSetFindQuery } from '../models/PriceSetFindQuery.js';
import { type PriceSetPersistenceOutputPort } from '../ports/PriceSetPersistenceOutputPort.js';
import { PriceSetFindQueryHandler } from './PriceSetFindQueryHandler.js';

describe(PriceSetFindQueryHandler, () => {
  let priceSetPersistenceOutputPortMock: Mocked<PriceSetPersistenceOutputPort>;
  let priceSetFindQueryHandler: PriceSetFindQueryHandler;

  beforeAll(() => {
    priceSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    priceSetFindQueryHandler = new PriceSetFindQueryHandler(
      priceSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let priceSetsFixture: PriceSet[];
      let queryFixture: PriceSetFindQuery;
      let result: unknown;

      beforeAll(async () => {
        priceSetsFixture = [PriceSetFixtures.any];
        queryFixture = new PriceSetFindQuery({
          filters: { ids: [PriceSetFixtures.any.id] },
        });

        priceSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
          priceSetsFixture,
        );

        result = await priceSetFindQueryHandler.handle(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceSetPersistenceOutputPort.findMany()', () => {
        expect(
          priceSetPersistenceOutputPortMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return the price sets', () => {
        expect(result).toBe(priceSetsFixture);
      });
    });
  });
});

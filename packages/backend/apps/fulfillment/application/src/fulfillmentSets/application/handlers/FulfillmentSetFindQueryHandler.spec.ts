import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { FulfillmentSetFindQueryHandler } from './FulfillmentSetFindQueryHandler.js';

describe(FulfillmentSetFindQueryHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let fulfillmentSetFindQueryHandler: FulfillmentSetFindQueryHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      search: vitest.fn(),
    };

    fulfillmentSetFindQueryHandler = new FulfillmentSetFindQueryHandler(
      fulfillmentSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let queryFixture: FulfillmentSetFindQuery;
      let fulfillmentSetsFixture: FulfillmentSet[];
      let result: unknown;

      beforeAll(async () => {
        queryFixture = new FulfillmentSetFindQuery({
          ids: [FulfillmentSetFixtures.any.id],
        });
        fulfillmentSetsFixture = [FulfillmentSetFixtures.any];

        fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
          fulfillmentSetsFixture,
        );

        result = await fulfillmentSetFindQueryHandler.handle(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fulfillmentSetPersistenceOutputPort.findMany()', () => {
        expect(
          fulfillmentSetPersistenceOutputPortMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return the fulfillment sets', () => {
        expect(result).toBe(fulfillmentSetsFixture);
      });
    });
  });
});

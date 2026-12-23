import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentSearchQueryInvalidError } from '../../../searches/application/models/FulfillmentSearchQueryInvalidError.js';
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { type FulfillmentSetSearchCriteria } from '../models/FulfillmentSetSearchCriteria.js';
import { FulfillmentSetSearchQuery } from '../models/FulfillmentSetSearchQuery.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { FulfillmentSetSearchQueryHandler } from './FulfillmentSetSearchQueryHandler.js';

describe(FulfillmentSetSearchQueryHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let fulfillmentSetSearchQueryHandler: FulfillmentSetSearchQueryHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      search: vitest.fn(),
    };

    fulfillmentSetSearchQueryHandler = new FulfillmentSetSearchQueryHandler(
      fulfillmentSetPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<
      [string, FulfillmentSetSearchQuery, FulfillmentSetSearchCriteria]
    >([
      [
        'a name within white space, no page and no page size',
        new FulfillmentSetSearchQuery({
          ids: undefined,
          nameLike: '  Pick  ',
          page: undefined,
          pageSize: undefined,
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
        {
          ids: undefined,
          limit: 10,
          nameLike: 'Pick',
          offset: 0,
          storeId: FulfillmentSetFixtures.any.storeId,
        },
      ],
      [
        'no name, no page and no page size',
        new FulfillmentSetSearchQuery({
          ids: undefined,
          nameLike: undefined,
          page: undefined,
          pageSize: undefined,
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
        {
          ids: undefined,
          limit: 10,
          nameLike: undefined,
          offset: 0,
          storeId: FulfillmentSetFixtures.any.storeId,
        },
      ],
      [
        'page 3 and page size 20',
        new FulfillmentSetSearchQuery({
          ids: undefined,
          nameLike: 'Pick',
          page: 3,
          pageSize: 20,
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
        {
          ids: undefined,
          limit: 20,
          nameLike: 'Pick',
          offset: 40,
          storeId: FulfillmentSetFixtures.any.storeId,
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: FulfillmentSetSearchQuery,
        expectedCriteria: FulfillmentSetSearchCriteria,
      ) => {
        describe('when called', () => {
          let fulfillmentSetsFixture: FulfillmentSet[];
          let result: unknown;

          beforeAll(async () => {
            fulfillmentSetsFixture = [FulfillmentSetFixtures.withNamePickup];

            fulfillmentSetPersistenceOutputPortMock.search.mockResolvedValueOnce(
              fulfillmentSetsFixture,
            );

            result =
              await fulfillmentSetSearchQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call fulfillmentSetPersistenceOutputPort.search()', () => {
            expect(
              fulfillmentSetPersistenceOutputPortMock.search,
            ).toHaveBeenCalledExactlyOnceWith(expectedCriteria);
          });

          it('should return the fulfillment sets', () => {
            expect(result).toBe(fulfillmentSetsFixture);
          });
        });
      },
    );

    describe('having ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          fulfillmentSetPersistenceOutputPortMock.search.mockResolvedValueOnce(
            [],
          );

          await fulfillmentSetSearchQueryHandler.handle(
            new FulfillmentSetSearchQuery({
              ids: [FulfillmentSetFixtures.any.id, 'not-a-uuid'],
              nameLike: undefined,
              page: undefined,
              pageSize: undefined,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fulfillmentSetPersistenceOutputPort.search() with the UUIDs only', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.search,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [FulfillmentSetFixtures.any.id],
            limit: 10,
            nameLike: undefined,
            offset: 0,
            storeId: FulfillmentSetFixtures.any.storeId,
          });
        });
      });
    });

    describe('having only ids that are not UUIDs', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await fulfillmentSetSearchQueryHandler.handle(
            new FulfillmentSetSearchQuery({
              ids: ['not-a-uuid'],
              nameLike: undefined,
              page: undefined,
              pageSize: undefined,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.search()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.search,
          ).not.toHaveBeenCalled();
        });

        it('should return no fulfillment sets', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a store identifier that is not a UUID', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await fulfillmentSetSearchQueryHandler.handle(
            new FulfillmentSetSearchQuery({
              ids: undefined,
              nameLike: 'Pick',
              page: undefined,
              pageSize: undefined,
              storeId: 'not-a-uuid',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.search()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.search,
          ).not.toHaveBeenCalled();
        });

        it('should return no fulfillment sets', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a name of fewer than 3 characters', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await fulfillmentSetSearchQueryHandler.handle(
              new FulfillmentSetSearchQuery({
                ids: undefined,
                nameLike: ' Pi ',
                page: undefined,
                pageSize: undefined,
                storeId: FulfillmentSetFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentSearchQueryInvalidError', () => {
          expect(FulfillmentSearchQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call fulfillmentSetPersistenceOutputPort.search()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.search,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

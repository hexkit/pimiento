import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { type ShippingOptionPersistenceOutputPort } from '../ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionFindQueryHandler } from './ShippingOptionFindQueryHandler.js';

describe(ShippingOptionFindQueryHandler, () => {
  let shippingOptionPersistenceOutputPortMock: Mocked<ShippingOptionPersistenceOutputPort>;
  let shippingOptionFindQueryHandler: ShippingOptionFindQueryHandler;

  beforeAll(() => {
    shippingOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    shippingOptionFindQueryHandler = new ShippingOptionFindQueryHandler(
      shippingOptionPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ShippingOptionFindQuery, ShippingOptionFindQuery]>([
      [
        'no filters',
        new ShippingOptionFindQuery({ filters: {} }),
        new ShippingOptionFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ShippingOptionFindQuery({
          filters: { ids: [ShippingOptionFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ShippingOptionFindQuery({
          filters: { ids: [ShippingOptionFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ShippingOptionFindQuery({
          filters: { ids: ['not-a-uuid', ShippingOptionFixtures.any.id] },
        }),
        new ShippingOptionFindQuery({
          filters: { ids: [ShippingOptionFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ShippingOptionFindQuery({
          filters: {
            storeIds: ['not-a-uuid', ShippingOptionFixtures.any.storeId],
          },
        }),
        new ShippingOptionFindQuery({
          filters: { storeIds: [ShippingOptionFixtures.any.storeId] },
        }),
      ],
      [
        'every filter, with one value of each that is not a UUID',
        new ShippingOptionFindQuery({
          filters: {
            fulfillmentSetIds: ['not-a-uuid', FulfillmentSetFixtures.any.id],
            serviceZoneIds: [
              'not-a-uuid',
              ShippingOptionFixtures.any.serviceZoneId,
            ],
            shippingProfileIds: [
              'not-a-uuid',
              ShippingOptionFixtures.any.shippingProfileId,
            ],
          },
        }),
        new ShippingOptionFindQuery({
          filters: {
            fulfillmentSetIds: [FulfillmentSetFixtures.any.id],
            serviceZoneIds: [ShippingOptionFixtures.any.serviceZoneId],
            shippingProfileIds: [ShippingOptionFixtures.any.shippingProfileId],
          },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ShippingOptionFindQuery,
        expectedQuery: ShippingOptionFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ShippingOption[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ShippingOptionFixtures.any];

            shippingOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await shippingOptionFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call shippingOptionPersistenceOutputPort.findMany()', () => {
            expect(
              shippingOptionPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ShippingOptionFindQuery]>([
      [
        'an empty id list',
        new ShippingOptionFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new ShippingOptionFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only shippingProfileIds that are not UUIDs',
        new ShippingOptionFindQuery({
          filters: { shippingProfileIds: ['not-a-uuid'] },
        }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ShippingOptionFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ShippingOptionFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await shippingOptionFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingOptionPersistenceOutputPort.findMany()', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ShippingOptionFindQuery]>([
      [
        'an invalid pagination',
        new ShippingOptionFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
    ])('having %s', (_: string, queryFixture: ShippingOptionFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await shippingOptionFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentFindQueryInvalidError', () => {
          expect(FulfillmentFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call shippingOptionPersistenceOutputPort.findMany()', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

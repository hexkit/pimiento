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
import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.js';
import { ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import { type ShippingProfilePersistenceOutputPort } from '../ports/ShippingProfilePersistenceOutputPort.js';
import { ShippingProfileFindQueryHandler } from './ShippingProfileFindQueryHandler.js';

describe(ShippingProfileFindQueryHandler, () => {
  let shippingProfilePersistenceOutputPortMock: Mocked<ShippingProfilePersistenceOutputPort>;
  let shippingProfileFindQueryHandler: ShippingProfileFindQueryHandler;

  beforeAll(() => {
    shippingProfilePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    shippingProfileFindQueryHandler = new ShippingProfileFindQueryHandler(
      shippingProfilePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ShippingProfileFindQuery, ShippingProfileFindQuery]>(
      [
        [
          'no filters',
          new ShippingProfileFindQuery({ filters: {} }),
          new ShippingProfileFindQuery({ filters: {} }),
        ],
        [
          'ids and a pagination',
          new ShippingProfileFindQuery({
            filters: { ids: [ShippingProfileFixtures.any.id] },
            pagination: { page: 2, pageSize: 5 },
          }),
          new ShippingProfileFindQuery({
            filters: { ids: [ShippingProfileFixtures.any.id] },
            pagination: { page: 2, pageSize: 5 },
          }),
        ],
        [
          'ids, one of them not a UUID',
          new ShippingProfileFindQuery({
            filters: { ids: ['not-a-uuid', ShippingProfileFixtures.any.id] },
          }),
          new ShippingProfileFindQuery({
            filters: { ids: [ShippingProfileFixtures.any.id] },
          }),
        ],
        [
          'storeIds, one of them not a UUID',
          new ShippingProfileFindQuery({
            filters: {
              storeIds: ['not-a-uuid', ShippingProfileFixtures.any.storeId],
            },
          }),
          new ShippingProfileFindQuery({
            filters: { storeIds: [ShippingProfileFixtures.any.storeId] },
          }),
        ],
        [
          'a name surrounded by spaces',
          new ShippingProfileFindQuery({ filters: { nameLike: '  Frag  ' } }),
          new ShippingProfileFindQuery({ filters: { nameLike: 'Frag' } }),
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        queryFixture: ShippingProfileFindQuery,
        expectedQuery: ShippingProfileFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ShippingProfile[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ShippingProfileFixtures.any];

            shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await shippingProfileFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call shippingProfilePersistenceOutputPort.findMany()', () => {
            expect(
              shippingProfilePersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ShippingProfileFindQuery]>([
      [
        'an empty id list',
        new ShippingProfileFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new ShippingProfileFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ShippingProfileFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ShippingProfileFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await shippingProfileFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfilePersistenceOutputPort.findMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ShippingProfileFindQuery]>([
      [
        'an invalid pagination',
        new ShippingProfileFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a name of fewer than 3 characters',
        new ShippingProfileFindQuery({ filters: { nameLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ShippingProfileFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await shippingProfileFindQueryHandler.handle(queryFixture);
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

        it('should not call shippingProfilePersistenceOutputPort.findMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { PriceRegionFindQueryInvalidError } from '../models/PriceRegionFindQueryInvalidError.js';
import { type PriceRegionPersistenceOutputPort } from '../ports/PriceRegionPersistenceOutputPort.js';
import { PriceRegionFindQueryHandler } from './PriceRegionFindQueryHandler.js';

describe(PriceRegionFindQueryHandler, () => {
  let priceRegionPersistenceOutputPortMock: Mocked<PriceRegionPersistenceOutputPort>;
  let priceRegionFindQueryHandler: PriceRegionFindQueryHandler;

  beforeAll(() => {
    priceRegionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    priceRegionFindQueryHandler = new PriceRegionFindQueryHandler(
      priceRegionPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, PriceRegionFindQuery, PriceRegionFindQuery]>([
      [
        'no filters',
        new PriceRegionFindQuery({ filters: {} }),
        new PriceRegionFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new PriceRegionFindQuery({
          filters: { ids: [PriceRegionFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new PriceRegionFindQuery({
          filters: { ids: [PriceRegionFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new PriceRegionFindQuery({
          filters: { ids: ['not-a-uuid', PriceRegionFixtures.any.id] },
        }),
        new PriceRegionFindQuery({
          filters: { ids: [PriceRegionFixtures.any.id] },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new PriceRegionFindQuery({
          filters: {
            storeIds: ['not-a-uuid', PriceRegionFixtures.any.storeId],
          },
        }),
        new PriceRegionFindQuery({
          filters: { storeIds: [PriceRegionFixtures.any.storeId] },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: PriceRegionFindQuery,
        expectedQuery: PriceRegionFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: PriceRegion[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [PriceRegionFixtures.any];

            priceRegionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await priceRegionFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionPersistenceOutputPort.findMany()', () => {
            expect(
              priceRegionPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, PriceRegionFindQuery]>([
      ['an empty id list', new PriceRegionFindQuery({ filters: { ids: [] } })],
      [
        'only ids that are not UUIDs',
        new PriceRegionFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new PriceRegionFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: PriceRegionFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceRegionFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceRegionPersistenceOutputPort.findMany()', () => {
          expect(
            priceRegionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having an invalid pagination', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await priceRegionFindQueryHandler.handle(
              new PriceRegionFindQuery({
                filters: {},
                pagination: { page: 0, pageSize: 5 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceRegionFindQueryInvalidError', () => {
          expect(PriceRegionFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call priceRegionPersistenceOutputPort.findMany()', () => {
          expect(
            priceRegionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

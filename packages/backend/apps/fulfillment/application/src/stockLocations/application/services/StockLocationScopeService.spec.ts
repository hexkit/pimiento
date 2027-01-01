import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StockLocation } from '../../domain/models/StockLocation.js';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.js';
import { StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { type StockLocationReference } from '../models/StockLocationReference.js';
import { type StockLocationPersistenceOutputPort } from '../ports/StockLocationPersistenceOutputPort.js';
import { StockLocationScopeService } from './StockLocationScopeService.js';

const ANOTHER_STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000009';

describe(StockLocationScopeService, () => {
  let stockLocationPersistenceOutputPortMock: Mocked<StockLocationPersistenceOutputPort>;
  let stockLocationScopeService: StockLocationScopeService;

  beforeAll(() => {
    stockLocationPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    stockLocationScopeService = new StockLocationScopeService(
      stockLocationPersistenceOutputPortMock,
    );
  });

  describe('.assertStockLocationsOfStores', () => {
    describe.each<[string, StockLocationReference]>([
      [
        'a malformed stock location id',
        {
          stockLocationId: 'not-a-uuid',
          storeId: StockLocationFixtures.any.storeId,
        },
      ],
      [
        'a malformed store id',
        {
          stockLocationId: StockLocationFixtures.any.id,
          storeId: 'not-a-uuid',
        },
      ],
    ])('having %s', (_: string, referenceFixture: StockLocationReference) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await stockLocationScopeService.assertStockLocationsOfStores([
              referenceFixture,
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StockLocationNotFoundError', () => {
          expect(StockLocationNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call stockLocationPersistenceOutputPort.findMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having references', () => {
      let referencesFixture: StockLocationReference[];

      beforeAll(() => {
        referencesFixture = [
          {
            stockLocationId: StockLocationFixtures.any.id.toUpperCase(),
            storeId: StockLocationFixtures.any.storeId.toUpperCase(),
          },
          {
            stockLocationId: StockLocationFixtures.any.id,
            storeId: StockLocationFixtures.any.storeId,
          },
        ];
      });

      describe('when called, and every stock location belongs to its store', () => {
        let result: unknown;

        beforeAll(async () => {
          stockLocationPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [StockLocationFixtures.any],
          );

          result =
            await stockLocationScopeService.assertStockLocationsOfStores(
              referencesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationPersistenceOutputPort.findMany() with distinct ids', () => {
          expect(
            stockLocationPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new StockLocationFindQuery({
              filters: {
                ids: [StockLocationFixtures.any.id],
                storeIds: [StockLocationFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, StockLocation[]]>([
        ['no stock location matches', []],
        [
          'a stock location belongs to another store',
          [
            {
              ...StockLocationFixtures.any,
              storeId: ANOTHER_STORE_ID_FIXTURE,
            },
          ],
        ],
      ])(
        'when called, and %s',
        (_: string, stockLocationsFixture: StockLocation[]) => {
          let thrown: unknown;

          beforeAll(async () => {
            stockLocationPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              stockLocationsFixture,
            );

            try {
              await stockLocationScopeService.assertStockLocationsOfStores(
                referencesFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a StockLocationNotFoundError', () => {
            expect(StockLocationNotFoundError.is(thrown)).toBe(true);
          });
        },
      );
    });
  });
});

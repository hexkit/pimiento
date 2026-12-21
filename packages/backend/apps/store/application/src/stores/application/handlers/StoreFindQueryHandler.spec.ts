import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Store } from '../../domain/models/Store.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { StoreFindQuery } from '../models/StoreFindQuery.js';
import { type StorePersistenceOutputPort } from '../ports/StorePersistenceOutputPort.js';
import { StoreFindQueryHandler } from './StoreFindQueryHandler.js';

describe(StoreFindQueryHandler, () => {
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;
  let storeFindQueryHandler: StoreFindQueryHandler;

  beforeAll(() => {
    storePersistenceOutputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findByIds: vitest.fn(),
      search: vitest.fn(),
      update: vitest.fn(),
    };

    storeFindQueryHandler = new StoreFindQueryHandler(
      storePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, readonly string[]]>([
      ['no ids', []],
      ['only malformed ids', [StoreFixtures.withIdMalformed.id, '']],
    ])('having %s', (_: string, idsFixture: readonly string[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await storeFindQueryHandler.handle(
            new StoreFindQuery({ ids: idsFixture }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storePersistenceOutputPort.findByIds()', () => {
          expect(
            storePersistenceOutputPortMock.findByIds,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty array', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, readonly string[], readonly string[]]>([
      [
        'a repeated id',
        [StoreFixtures.any.id, StoreFixtures.any.id],
        [StoreFixtures.any.id],
      ],
      [
        'an uppercase id',
        [StoreFixtures.withIdUppercase.id],
        [StoreFixtures.any.id],
      ],
      [
        'a mix of malformed, uppercase, repeated, and lowercase ids',
        [
          StoreFixtures.withIdMalformed.id,
          StoreFixtures.withIdUppercase.id,
          StoreFixtures.any.id,
          StoreFixtures.other.id,
        ],
        [StoreFixtures.any.id, StoreFixtures.other.id],
      ],
    ])(
      'having %s',
      (
        _: string,
        idsFixture: readonly string[],
        expectedIds: readonly string[],
      ) => {
        describe('when called', () => {
          let storesFixture: Store[];
          let result: unknown;

          beforeAll(async () => {
            storesFixture = [StoreFixtures.any];

            storePersistenceOutputPortMock.findByIds.mockResolvedValueOnce(
              storesFixture,
            );

            result = await storeFindQueryHandler.handle(
              new StoreFindQuery({ ids: idsFixture }),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call storePersistenceOutputPort.findByIds() with the normalized ids', () => {
            expect(
              storePersistenceOutputPortMock.findByIds,
            ).toHaveBeenCalledExactlyOnceWith(expectedIds);
          });

          it('should return the stores', () => {
            expect(result).toBe(storesFixture);
          });
        });
      },
    );
  });
});

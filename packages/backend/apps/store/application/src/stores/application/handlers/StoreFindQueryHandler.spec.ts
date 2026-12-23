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
import { StoreFindQueryInvalidError } from '../models/StoreFindQueryInvalidError.js';
import { type StorePersistenceOutputPort } from '../ports/StorePersistenceOutputPort.js';
import { type StoreFindQueryValidator } from '../services/StoreFindQueryValidator.js';
import { StoreFindQueryHandler } from './StoreFindQueryHandler.js';

describe(StoreFindQueryHandler, () => {
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;
  let storeFindQueryValidatorMock: Mocked<StoreFindQueryValidator>;
  let storeFindQueryHandler: StoreFindQueryHandler;

  beforeAll(() => {
    storePersistenceOutputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    storeFindQueryValidatorMock = {
      validate: vitest.fn(),
    } as Partial<
      Mocked<StoreFindQueryValidator>
    > as Mocked<StoreFindQueryValidator>;

    storeFindQueryHandler = new StoreFindQueryHandler(
      storePersistenceOutputPortMock,
      storeFindQueryValidatorMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, StoreFindQuery, StoreFindQuery]>([
      [
        'no filters',
        new StoreFindQuery({ filters: {} }),
        new StoreFindQuery({ filters: {} }),
      ],
      [
        'a repeated id',
        new StoreFindQuery({
          filters: { ids: [StoreFixtures.any.id, StoreFixtures.any.id] },
        }),
        new StoreFindQuery({ filters: { ids: [StoreFixtures.any.id] } }),
      ],
      [
        'an uppercase id',
        new StoreFindQuery({
          filters: { ids: [StoreFixtures.withIdUppercase.id] },
        }),
        new StoreFindQuery({ filters: { ids: [StoreFixtures.any.id] } }),
      ],
      [
        'a mix of malformed, uppercase, repeated, and lowercase ids',
        new StoreFindQuery({
          filters: {
            ids: [
              StoreFixtures.withIdMalformed.id,
              StoreFixtures.withIdUppercase.id,
              StoreFixtures.any.id,
              StoreFixtures.other.id,
            ],
          },
        }),
        new StoreFindQuery({
          filters: { ids: [StoreFixtures.any.id, StoreFixtures.other.id] },
        }),
      ],
      [
        'a name surrounded by spaces and a pagination',
        new StoreFindQuery({
          filters: { nameLike: '  Main  ' },
          pagination: { page: 2, pageSize: 5 },
        }),
        new StoreFindQuery({
          filters: { nameLike: 'Main' },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: StoreFindQuery,
        expectedQuery: StoreFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: Store[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [StoreFixtures.any];

            storePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await storeFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call storePersistenceOutputPort.findMany()', () => {
            expect(
              storePersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should call storeFindQueryValidator.validate()', () => {
            expect(
              storeFindQueryValidatorMock.validate,
            ).toHaveBeenCalledExactlyOnceWith(queryFixture);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, StoreFindQuery]>([
      ['no ids', new StoreFindQuery({ filters: { ids: [] } })],
      [
        'only malformed ids',
        new StoreFindQuery({
          filters: { ids: [StoreFixtures.withIdMalformed.id, ''] },
        }),
      ],
    ])('having %s', (_: string, queryFixture: StoreFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await storeFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storePersistenceOutputPort.findMany()', () => {
          expect(
            storePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having an invalid query', () => {
      describe('when called', () => {
        let errorFixture: StoreFindQueryInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreFindQueryInvalidError();

          storeFindQueryValidatorMock.validate.mockImplementationOnce(() => {
            throw errorFixture;
          });

          try {
            await storeFindQueryHandler.handle(
              new StoreFindQuery({ filters: { nameLike: 'Ma' } }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the StoreFindQueryInvalidError', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call storePersistenceOutputPort.findMany()', () => {
          expect(
            storePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});

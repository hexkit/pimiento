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
import { type StoreSearchCriteria } from '../models/StoreSearchCriteria.js';
import { StoreSearchQuery } from '../models/StoreSearchQuery.js';
import { StoreSearchQueryInvalidError } from '../models/StoreSearchQueryInvalidError.js';
import { type StorePersistenceOutputPort } from '../ports/StorePersistenceOutputPort.js';
import { type StoreSearchQueryValidator } from '../services/StoreSearchQueryValidator.js';
import { StoreSearchQueryHandler } from './StoreSearchQueryHandler.js';

describe(StoreSearchQueryHandler, () => {
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;
  let storeSearchQueryValidatorMock: Mocked<StoreSearchQueryValidator>;
  let storeSearchQueryHandler: StoreSearchQueryHandler;

  beforeAll(() => {
    storePersistenceOutputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findByIds: vitest.fn(),
      search: vitest.fn(),
      update: vitest.fn(),
    };
    storeSearchQueryValidatorMock = {
      validate: vitest.fn(),
    } as Partial<
      Mocked<StoreSearchQueryValidator>
    > as Mocked<StoreSearchQueryValidator>;

    storeSearchQueryHandler = new StoreSearchQueryHandler(
      storePersistenceOutputPortMock,
      storeSearchQueryValidatorMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, Partial<StoreSearchQuery>, StoreSearchCriteria]>([
      [
        'no page and no page size',
        {},
        { limit: 10, nameLike: undefined, offset: 0 },
      ],
      [
        'page 3 and page size 20',
        { page: 3, pageSize: 20 },
        { limit: 20, nameLike: undefined, offset: 40 },
      ],
      ['page 2', { page: 2 }, { limit: 10, nameLike: undefined, offset: 10 }],
      [
        'page size 5',
        { pageSize: 5 },
        { limit: 5, nameLike: undefined, offset: 0 },
      ],
      [
        'a nameLike within white space',
        { nameLike: '  Main Store  ' },
        { limit: 10, nameLike: 'Main Store', offset: 0 },
      ],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<StoreSearchQuery>,
        expectedCriteria: StoreSearchCriteria,
      ) => {
        let queryFixture: StoreSearchQuery;

        beforeAll(() => {
          queryFixture = new StoreSearchQuery(propertiesFixture);
        });

        describe('when called', () => {
          let storesFixture: Store[];
          let result: unknown;

          beforeAll(async () => {
            storesFixture = [StoreFixtures.any, StoreFixtures.other];

            storePersistenceOutputPortMock.search.mockResolvedValueOnce(
              storesFixture,
            );

            result = await storeSearchQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call storeSearchQueryValidator.validate()', () => {
            expect(
              storeSearchQueryValidatorMock.validate,
            ).toHaveBeenCalledExactlyOnceWith(queryFixture);
          });

          it('should call storePersistenceOutputPort.search()', () => {
            expect(
              storePersistenceOutputPortMock.search,
            ).toHaveBeenCalledExactlyOnceWith(expectedCriteria);
          });

          it('should return the stores', () => {
            expect(result).toBe(storesFixture);
          });
        });
      },
    );

    describe('having a query the validator refuses', () => {
      let queryFixture: StoreSearchQuery;

      beforeAll(() => {
        queryFixture = new StoreSearchQuery({ page: 0 });
      });

      describe('when called', () => {
        let errorFixture: StoreSearchQueryInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreSearchQueryInvalidError();

          storeSearchQueryValidatorMock.validate.mockImplementationOnce(
            (): never => {
              throw errorFixture;
            },
          );

          try {
            await storeSearchQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storePersistenceOutputPort.search()', () => {
          expect(storePersistenceOutputPortMock.search).not.toHaveBeenCalled();
        });

        it('should throw the validator error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

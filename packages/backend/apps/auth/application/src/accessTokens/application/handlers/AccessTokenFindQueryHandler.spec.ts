import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { AccessTokenFindQuery } from '../models/AccessTokenFindQuery.js';
import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';
import { AccessTokenStoreUnavailableError } from '../models/AccessTokenStoreUnavailableError.js';
import { type AccessTokenPersistenceOutputPort } from '../ports/AccessTokenPersistenceOutputPort.js';
import { AccessTokenFindQueryHandler } from './AccessTokenFindQueryHandler.js';

describe(AccessTokenFindQueryHandler, () => {
  let accessTokenFindQueryHandler: AccessTokenFindQueryHandler;
  let accessTokenPersistenceOutputPortMock: Mocked<AccessTokenPersistenceOutputPort>;

  beforeAll(() => {
    accessTokenPersistenceOutputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      issue: vitest.fn(),
      revoke: vitest.fn(),
    };

    accessTokenFindQueryHandler = new AccessTokenFindQueryHandler(
      accessTokenPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a token hash', () => {
      let queryFixture: AccessTokenFindQuery;

      beforeAll(() => {
        queryFixture = new AccessTokenFindQuery({
          filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
        });
      });

      describe('when called, and accessTokenPersistenceOutputPort.findMany() resolves records', () => {
        let recordsFixture: AccessTokenRecord[];
        let result: unknown;

        beforeAll(async () => {
          recordsFixture = [AccessTokenFixtures.anyRecord];

          accessTokenPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            recordsFixture,
          );

          result = await accessTokenFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call accessTokenPersistenceOutputPort.findMany() with the query', () => {
          expect(
            accessTokenPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should return the records', () => {
          expect(result).toBe(recordsFixture);
        });
      });

      describe('when called, and accessTokenPersistenceOutputPort.findMany() rejects', () => {
        let storeErrorFixture: AccessTokenStoreUnavailableError;
        let thrown: unknown;

        beforeAll(async () => {
          storeErrorFixture = new AccessTokenStoreUnavailableError();

          accessTokenPersistenceOutputPortMock.findMany.mockRejectedValueOnce(
            storeErrorFixture,
          );

          try {
            await accessTokenFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the store error', () => {
          expect(thrown).toBe(storeErrorFixture);
        });
      });
    });
  });
});

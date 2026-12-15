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
      find: vitest.fn(),
      issue: vitest.fn(),
      revoke: vitest.fn(),
    };

    accessTokenFindQueryHandler = new AccessTokenFindQueryHandler(
      accessTokenPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a well formed token', () => {
      let queryFixture: AccessTokenFindQuery;

      beforeAll(() => {
        queryFixture = new AccessTokenFindQuery(AccessTokenFixtures.any);
      });

      describe('when called, and accessTokenPersistenceOutputPort.find() resolves a record', () => {
        let recordFixture: AccessTokenRecord;
        let result: unknown;

        beforeAll(async () => {
          recordFixture = AccessTokenFixtures.anyRecord;

          accessTokenPersistenceOutputPortMock.find.mockResolvedValueOnce(
            recordFixture,
          );

          result = await accessTokenFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call accessTokenPersistenceOutputPort.find() with the hash', () => {
          expect(
            accessTokenPersistenceOutputPortMock.find,
          ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.anyHash);
        });

        it('should return the record', () => {
          expect(result).toBe(recordFixture);
        });
      });

      describe('when called, and accessTokenPersistenceOutputPort.find() resolves null', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenPersistenceOutputPortMock.find.mockResolvedValueOnce(null);

          result = await accessTokenFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });

      describe('when called, and accessTokenPersistenceOutputPort.find() rejects', () => {
        let storeErrorFixture: AccessTokenStoreUnavailableError;
        let thrown: unknown;

        beforeAll(async () => {
          storeErrorFixture = new AccessTokenStoreUnavailableError();

          accessTokenPersistenceOutputPortMock.find.mockRejectedValueOnce(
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

    describe('having a malformed token', () => {
      let queryFixture: AccessTokenFindQuery;

      beforeAll(() => {
        queryFixture = new AccessTokenFindQuery(
          AccessTokenFixtures.withMalformedToken,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await accessTokenFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call accessTokenPersistenceOutputPort.find()', () => {
          expect(
            accessTokenPersistenceOutputPortMock.find,
          ).not.toHaveBeenCalled();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});

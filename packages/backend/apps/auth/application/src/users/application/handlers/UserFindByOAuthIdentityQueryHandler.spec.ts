import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { UserFindByOAuthIdentityQuery } from '../models/UserFindByOAuthIdentityQuery.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { UserFindByOAuthIdentityQueryHandler } from './UserFindByOAuthIdentityQueryHandler.js';

describe(UserFindByOAuthIdentityQueryHandler, () => {
  let userFindByOAuthIdentityQueryHandler: UserFindByOAuthIdentityQueryHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      deleteMany: vitest.fn(),
      find: vitest.fn(),
      findByEmail: vitest.fn(),
      findById: vitest.fn(),
      findByOAuthIdentity: vitest.fn(),
      findPasswordCredentialByEmail: vitest.fn(),
      linkOAuthIdentity: vitest.fn(),
      replaceEmailVerificationToken: vitest.fn(),
      replacePasswordResetToken: vitest.fn(),
      resetPassword: vitest.fn(),
      setPassword: vitest.fn(),
      takeOverWithOAuthIdentity: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    userFindByOAuthIdentityQueryHandler =
      new UserFindByOAuthIdentityQueryHandler(userPersistenceOutputPortMock);
  });

  describe('.handle', () => {
    describe('having an issuer and a subject', () => {
      let queryFixture: UserFindByOAuthIdentityQuery;

      beforeAll(() => {
        queryFixture = new UserFindByOAuthIdentityQuery(
          UserFixtures.anyIssuer,
          UserFixtures.anySubject,
        );
      });

      describe('when called, and userPersistenceOutputPort.findByOAuthIdentity() resolves a user', () => {
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          userPersistenceOutputPortMock.findByOAuthIdentity.mockResolvedValueOnce(
            userFixture,
          );

          result =
            await userFindByOAuthIdentityQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findByOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.findByOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(
            queryFixture.issuer,
            queryFixture.subject,
          );
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.findByOAuthIdentity() resolves null', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findByOAuthIdentity.mockResolvedValueOnce(
            null,
          );

          result =
            await userFindByOAuthIdentityQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findByOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.findByOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(
            queryFixture.issuer,
            queryFixture.subject,
          );
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});

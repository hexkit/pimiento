import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { UserFindQueryHandler } from './UserFindQueryHandler.js';

const ANOTHER_EMAIL_FIXTURE: string = 'other@example.com';
const EMAIL_IN_ANOTHER_CASE_FIXTURE: string = ' JSmith@Example.com ';

describe(UserFindQueryHandler, () => {
  let userFindQueryHandler: UserFindQueryHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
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

    userFindQueryHandler = new UserFindQueryHandler(
      userPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having an id', () => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery({
          id: UserFixtures.any.id,
        });
      });

      describe('when called, and userPersistenceOutputPort.findById() resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          userPersistenceOutputPortMock.findById.mockResolvedValueOnce(
            userFixture,
          );

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findById()', () => {
          expect(
            userPersistenceOutputPortMock.findById,
          ).toHaveBeenCalledExactlyOnceWith(userFixture.id);
        });

        it('should not call userPersistenceOutputPort.findByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findByEmail,
          ).not.toHaveBeenCalled();
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.findById() resolves null', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findById.mockResolvedValueOnce(null);

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having an email in another case', () => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery({
          email: EMAIL_IN_ANOTHER_CASE_FIXTURE,
        });
      });

      describe('when called, and userPersistenceOutputPort.findByEmail() resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          userPersistenceOutputPortMock.findByEmail.mockResolvedValueOnce(
            userFixture,
          );

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findByEmail() with the normalized email', () => {
          expect(
            userPersistenceOutputPortMock.findByEmail,
          ).toHaveBeenCalledExactlyOnceWith(userFixture.email);
        });

        it('should not call userPersistenceOutputPort.findById()', () => {
          expect(userPersistenceOutputPortMock.findById).not.toHaveBeenCalled();
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.findByEmail() resolves null', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findByEmail.mockResolvedValueOnce(null);

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having an id and an email in another case', () => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery({
          email: EMAIL_IN_ANOTHER_CASE_FIXTURE,
          id: UserFixtures.any.id,
        });
      });

      describe('when called, and userPersistenceOutputPort.findById() resolves a user with that email', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          userPersistenceOutputPortMock.findById.mockResolvedValueOnce(
            userFixture,
          );

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findById()', () => {
          expect(
            userPersistenceOutputPortMock.findById,
          ).toHaveBeenCalledExactlyOnceWith(userFixture.id);
        });

        it('should not call userPersistenceOutputPort.findByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findByEmail,
          ).not.toHaveBeenCalled();
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.findById() resolves a user with another email', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findById.mockResolvedValueOnce({
            ...UserFixtures.any,
            email: ANOTHER_EMAIL_FIXTURE,
          });

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });

      describe('when called, and userPersistenceOutputPort.findById() resolves null', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findById.mockResolvedValueOnce(null);

          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a malformed id', () => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery({
          id: UserFixtures.withIdMalformed,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.findById()', () => {
          expect(userPersistenceOutputPortMock.findById).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.findByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findByEmail,
          ).not.toHaveBeenCalled();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a malformed id and an email', () => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery({
          email: UserFixtures.any.email,
          id: UserFixtures.withIdMalformed,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.findById()', () => {
          expect(userPersistenceOutputPortMock.findById).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.findByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findByEmail,
          ).not.toHaveBeenCalled();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having no criteria', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await userFindQueryHandler.handle(new UserFindQuery({}));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.findById()', () => {
          expect(userPersistenceOutputPortMock.findById).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.findByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findByEmail,
          ).not.toHaveBeenCalled();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});

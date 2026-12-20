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
import { type UserFindCriteria } from '../models/UserFindCriteria.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserFindQueryInvalidError } from '../models/UserFindQueryInvalidError.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { type UserFindQueryValidator } from '../services/UserFindQueryValidator.js';
import { UserFindQueryHandler } from './UserFindQueryHandler.js';

const EMAIL_IN_ANOTHER_CASE_FIXTURE: string = ' JSmith@Example.com ';
const EMAIL_LIKE_IN_ANOTHER_CASE_FIXTURE: string = ' SMITH ';
const NORMALIZED_EMAIL_LIKE_FIXTURE: string = 'smith';

describe(UserFindQueryHandler, () => {
  let userFindQueryHandler: UserFindQueryHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;
  let userFindQueryValidatorMock: Mocked<UserFindQueryValidator>;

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
    userFindQueryValidatorMock = {
      validate: vitest.fn(),
    } as Partial<
      Mocked<UserFindQueryValidator>
    > as Mocked<UserFindQueryValidator>;

    userFindQueryHandler = new UserFindQueryHandler(
      userPersistenceOutputPortMock,
      userFindQueryValidatorMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, Partial<UserFindQuery>, UserFindCriteria]>([
      [
        'an id',
        { id: UserFixtures.any.id },
        {
          email: undefined,
          emailLike: undefined,
          id: UserFixtures.any.id,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
      ],
      [
        'an email in another case',
        { email: EMAIL_IN_ANOTHER_CASE_FIXTURE },
        {
          email: UserFixtures.any.email,
          emailLike: undefined,
          id: undefined,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
      ],
      [
        'an emailLike in another case',
        { emailLike: EMAIL_LIKE_IN_ANOTHER_CASE_FIXTURE },
        {
          email: undefined,
          emailLike: NORMALIZED_EMAIL_LIKE_FIXTURE,
          id: undefined,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
      ],
      [
        'page 3 and page size 20',
        { page: 3, pageSize: 20 },
        {
          email: undefined,
          emailLike: undefined,
          id: undefined,
          ids: undefined,
          limit: 20,
          offset: 40,
        },
      ],
      [
        'ids in another case, with a malformed one',
        {
          ids: [UserFixtures.withIdUppercase, UserFixtures.withIdMalformed],
        },
        {
          email: undefined,
          emailLike: undefined,
          id: undefined,
          ids: [UserFixtures.any.id],
          limit: 10,
          offset: 0,
        },
      ],
      [
        'an empty ids list',
        { ids: [] },
        {
          email: undefined,
          emailLike: undefined,
          id: undefined,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
      ],
      [
        'no criteria',
        {},
        {
          email: undefined,
          emailLike: undefined,
          id: undefined,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<UserFindQuery>,
        expectedCriteria: UserFindCriteria,
      ) => {
        let queryFixture: UserFindQuery;

        beforeAll(() => {
          queryFixture = new UserFindQuery(propertiesFixture);
        });

        describe('when called, and userPersistenceOutputPort.find() resolves users', () => {
          let usersFixture: UserWithCredentialVersion[];
          let result: unknown;

          beforeAll(async () => {
            usersFixture = [UserFixtures.any];

            userPersistenceOutputPortMock.find.mockResolvedValueOnce(
              usersFixture,
            );

            result = await userFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call userFindQueryValidator.validate()', () => {
            expect(
              userFindQueryValidatorMock.validate,
            ).toHaveBeenCalledExactlyOnceWith(queryFixture);
          });

          it('should call userPersistenceOutputPort.find()', () => {
            expect(
              userPersistenceOutputPortMock.find,
            ).toHaveBeenCalledExactlyOnceWith(expectedCriteria);
          });

          it('should return the users', () => {
            expect(result).toBe(usersFixture);
          });
        });
      },
    );

    describe.each<[string, Partial<UserFindQuery>]>([
      [
        'a malformed id',
        { email: UserFixtures.any.email, id: UserFixtures.withIdMalformed },
      ],
      ['only malformed ids', { ids: [UserFixtures.withIdMalformed] }],
    ])('having %s', (_: string, propertiesFixture: Partial<UserFindQuery>) => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery(propertiesFixture);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await userFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.find()', () => {
          expect(userPersistenceOutputPortMock.find).not.toHaveBeenCalled();
        });

        it('should return no users', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a query the validator refuses', () => {
      let queryFixture: UserFindQuery;

      beforeAll(() => {
        queryFixture = new UserFindQuery({
          emailLike: 'sm',
        });
      });

      describe('when called', () => {
        let errorFixture: UserFindQueryInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new UserFindQueryInvalidError();

          userFindQueryValidatorMock.validate.mockImplementationOnce(
            (): never => {
              throw errorFixture;
            },
          );

          try {
            await userFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.find()', () => {
          expect(userPersistenceOutputPortMock.find).not.toHaveBeenCalled();
        });

        it('should throw the validator error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

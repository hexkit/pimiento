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
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserFindQueryInvalidError } from '../models/UserFindQueryInvalidError.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { type UserFindQueryValidator } from '../services/UserFindQueryValidator.js';
import { UserFindQueryHandler } from './UserFindQueryHandler.js';

const EMAIL_IN_ANOTHER_CASE_FIXTURE: string = ' JSmith@Example.com ';
const EMAIL_LIKE_IN_ANOTHER_CASE_FIXTURE: string = ' SMITH ';
const NORMALIZED_EMAIL_LIKE_FIXTURE: string = 'smith';

type UserFindQueryProperties = ConstructorParameters<typeof UserFindQuery>[0];

describe(UserFindQueryHandler, () => {
  let userFindQueryHandler: UserFindQueryHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;
  let userFindQueryValidatorMock: Mocked<UserFindQueryValidator>;

  beforeAll(() => {
    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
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
    describe.each<[string, UserFindQueryProperties, UserFindQueryProperties]>([
      ['no filters', { filters: {} }, { filters: {} }],
      [
        'an email in another case',
        { filters: { email: EMAIL_IN_ANOTHER_CASE_FIXTURE } },
        { filters: { email: UserFixtures.any.email } },
      ],
      [
        'an emailLike in another case',
        { filters: { emailLike: EMAIL_LIKE_IN_ANOTHER_CASE_FIXTURE } },
        { filters: { emailLike: NORMALIZED_EMAIL_LIKE_FIXTURE } },
      ],
      [
        'ids in another case, with a malformed one',
        {
          filters: {
            ids: [UserFixtures.withIdUppercase, UserFixtures.withIdMalformed],
          },
        },
        { filters: { ids: [UserFixtures.any.id] } },
      ],
      [
        'an OAuth identity',
        {
          filters: {
            oauthIdentity: {
              issuer: UserFixtures.anyIssuer,
              subject: UserFixtures.anySubject,
            },
          },
        },
        {
          filters: {
            oauthIdentity: {
              issuer: UserFixtures.anyIssuer,
              subject: UserFixtures.anySubject,
            },
          },
        },
      ],
      [
        'a pagination',
        { filters: {}, pagination: { page: 3, pageSize: 20 } },
        { filters: {}, pagination: { page: 3, pageSize: 20 } },
      ],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: UserFindQueryProperties,
        expectedProperties: UserFindQueryProperties,
      ) => {
        let queryFixture: UserFindQuery;

        beforeAll(() => {
          queryFixture = new UserFindQuery(propertiesFixture);
        });

        describe('when called, and userPersistenceOutputPort.findMany() resolves users', () => {
          let usersFixture: UserWithCredentialVersion[];
          let result: unknown;

          beforeAll(async () => {
            usersFixture = [UserFixtures.any];

            userPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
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

          it('should call userPersistenceOutputPort.findMany()', () => {
            expect(
              userPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              new UserFindQuery(expectedProperties),
            );
          });

          it('should return the users', () => {
            expect(result).toBe(usersFixture);
          });
        });
      },
    );

    describe.each<[string, UserFindQueryProperties]>([
      [
        'a malformed id with an email',
        {
          filters: {
            email: UserFixtures.any.email,
            ids: [UserFixtures.withIdMalformed],
          },
        },
      ],
      ['an empty ids list', { filters: { ids: [] } }],
      [
        'only malformed ids',
        { filters: { ids: [UserFixtures.withIdMalformed] } },
      ],
    ])('having %s', (_: string, propertiesFixture: UserFindQueryProperties) => {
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

        it('should not call userPersistenceOutputPort.findMany()', () => {
          expect(userPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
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
          filters: {
            emailLike: 'sm',
          },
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

        it('should not call userPersistenceOutputPort.findMany()', () => {
          expect(userPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
        });

        it('should throw the validator error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});

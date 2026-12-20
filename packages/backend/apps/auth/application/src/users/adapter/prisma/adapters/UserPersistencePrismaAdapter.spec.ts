import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { OAuthIdentityAlreadyUsedError } from '../../../application/models/OAuthIdentityAlreadyUsedError.js';
import { OAuthIssuerAlreadyLinkedError } from '../../../application/models/OAuthIssuerAlreadyLinkedError.js';
import { type PasswordCredential } from '../../../application/models/PasswordCredential.js';
import { UserEmailAlreadyUsedError } from '../../../application/models/UserEmailAlreadyUsedError.js';
import { type UserFindCriteria } from '../../../application/models/UserFindCriteria.js';
import { UserNotFoundError } from '../../../application/models/UserNotFoundError.js';
import { type UserWithOAuthIdentityToPersist } from '../../../application/models/UserWithOAuthIdentityToPersist.js';
import { type UserWithPasswordToPersist } from '../../../application/models/UserWithPasswordToPersist.js';
import { type OAuthIdentity } from '../../../domain/models/OAuthIdentity.js';
import { type UserWithCredentialVersion } from '../../../domain/models/UserWithCredentialVersion.js';
import { UserPersistencePrismaAdapter } from './UserPersistencePrismaAdapter.js';

interface OAuthIdentityRowFixture {
  id: string;
  issuer: string;
  subject: string;
  userId: string;
}

interface UserRowFixture {
  created_at: Date;
  credentialVersion: number;
  email: string;
  emailVerified: boolean;
  id: string;
  oauthIdentities: OAuthIdentityRowFixture[];
  passwordCredential: { passwordHash: string; userId: string } | null;
  roles: string[];
  updated_at: Date;
}

const USER_INCLUDE_FIXTURE: {
  oauthIdentities: { orderBy: { issuer: 'asc' } };
  passwordCredential: true;
} = {
  oauthIdentities: {
    orderBy: {
      issuer: 'asc',
    },
  },
  passwordCredential: true,
};

function knownRequestError(
  code: string,
  meta: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
    meta,
  });
}

function uniqueConstraintError(
  constraint: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return knownRequestError('P2002', {
    driverAdapterError: {
      cause: {
        constraint,
        kind: 'UniqueConstraintViolation',
      },
    },
  });
}

function userRow(
  user: UserWithCredentialVersion,
  passwordHash: string | null,
): UserRowFixture {
  return {
    created_at: new Date('2026-12-09T00:00:00.000Z'),
    credentialVersion: user.credentialVersion,
    email: user.email,
    emailVerified: user.emailVerified,
    id: user.id,
    oauthIdentities: user.oauthIdentities.map(
      (identity: OAuthIdentity): OAuthIdentityRowFixture => ({
        id: identity.id,
        issuer: identity.issuer,
        subject: identity.subject,
        userId: user.id,
      }),
    ),
    passwordCredential:
      passwordHash === null
        ? null
        : {
            passwordHash,
            userId: user.id,
          },
    roles: [...user.roles],
    updated_at: new Date('2026-12-09T00:00:00.000Z'),
  };
}

function userWithPasswordToPersist(): UserWithPasswordToPersist {
  return {
    email: UserFixtures.any.email,
    id: UserFixtures.any.id,
    passwordHash: UserFixtures.anyPasswordHash,
    roles: UserFixtures.withRolesAdminAndMember,
  };
}

function userWithOAuthIdentityToPersist(): UserWithOAuthIdentityToPersist {
  return {
    email: UserFixtures.any.email,
    id: UserFixtures.any.id,
    identity: UserFixtures.anyOAuthIdentity,
    roles: UserFixtures.withRolesAdminAndMember,
  };
}

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(UserPersistencePrismaAdapter, () => {
  let emailVerificationTokenDeleteManyMock: ReturnType<typeof vitest.fn>;
  let emailVerificationTokenFindUniqueMock: ReturnType<typeof vitest.fn>;
  let emailVerificationTokenUpsertMock: ReturnType<typeof vitest.fn>;
  let oAuthIdentityCreateMock: ReturnType<typeof vitest.fn>;
  let oAuthIdentityFindUniqueMock: ReturnType<typeof vitest.fn>;
  let passwordCredentialDeleteManyMock: ReturnType<typeof vitest.fn>;
  let passwordCredentialUpsertMock: ReturnType<typeof vitest.fn>;
  let passwordResetTokenDeleteManyMock: ReturnType<typeof vitest.fn>;
  let passwordResetTokenFindUniqueMock: ReturnType<typeof vitest.fn>;
  let passwordResetTokenUpsertMock: ReturnType<typeof vitest.fn>;
  let transactionClientMock: Prisma.TransactionClient;
  let transactionMock: ReturnType<typeof vitest.fn>;
  let transactionUserFindUniqueMock: ReturnType<typeof vitest.fn>;
  let transactionUserUpdateManyMock: ReturnType<typeof vitest.fn>;
  let transactionUserUpdateMock: ReturnType<typeof vitest.fn>;
  let userCreateMock: ReturnType<typeof vitest.fn>;
  let queryRawMock: ReturnType<typeof vitest.fn>;
  let userFindFirstMock: ReturnType<typeof vitest.fn>;
  let userFindManyMock: ReturnType<typeof vitest.fn>;
  let userFindUniqueMock: ReturnType<typeof vitest.fn>;
  let userPersistencePrismaAdapter: UserPersistencePrismaAdapter;
  let userUpdateMock: ReturnType<typeof vitest.fn>;

  beforeAll(() => {
    emailVerificationTokenDeleteManyMock = vitest.fn();
    emailVerificationTokenFindUniqueMock = vitest.fn();
    emailVerificationTokenUpsertMock = vitest.fn();
    oAuthIdentityCreateMock = vitest.fn();
    oAuthIdentityFindUniqueMock = vitest.fn();
    passwordCredentialDeleteManyMock = vitest.fn();
    passwordCredentialUpsertMock = vitest.fn();
    passwordResetTokenDeleteManyMock = vitest.fn();
    passwordResetTokenFindUniqueMock = vitest.fn();
    passwordResetTokenUpsertMock = vitest.fn();
    transactionUserFindUniqueMock = vitest.fn();
    transactionUserUpdateManyMock = vitest.fn();
    transactionUserUpdateMock = vitest.fn();
    queryRawMock = vitest.fn();
    userCreateMock = vitest.fn();
    userFindFirstMock = vitest.fn();
    userFindManyMock = vitest.fn();
    userFindUniqueMock = vitest.fn();
    userUpdateMock = vitest.fn();

    transactionClientMock = {
      emailVerificationToken: {
        deleteMany: emailVerificationTokenDeleteManyMock,
        findUnique: emailVerificationTokenFindUniqueMock,
      },
      oAuthIdentity: {
        create: oAuthIdentityCreateMock,
        findUnique: oAuthIdentityFindUniqueMock,
      },
      passwordCredential: {
        deleteMany: passwordCredentialDeleteManyMock,
        upsert: passwordCredentialUpsertMock,
      },
      passwordResetToken: {
        deleteMany: passwordResetTokenDeleteManyMock,
        findUnique: passwordResetTokenFindUniqueMock,
      },
      user: {
        findUnique: transactionUserFindUniqueMock,
        update: transactionUserUpdateMock,
        updateMany: transactionUserUpdateManyMock,
      },
    } as unknown as Prisma.TransactionClient;

    transactionMock = vitest
      .fn()
      .mockImplementation(
        async (
          callback: (transaction: Prisma.TransactionClient) => Promise<unknown>,
        ): Promise<unknown> => callback(transactionClientMock),
      );

    userPersistencePrismaAdapter = new UserPersistencePrismaAdapter({
      $queryRaw: queryRawMock,
      $transaction: transactionMock,
      emailVerificationToken: {
        upsert: emailVerificationTokenUpsertMock,
      },
      passwordResetToken: {
        upsert: passwordResetTokenUpsertMock,
      },
      user: {
        create: userCreateMock,
        findFirst: userFindFirstMock,
        findMany: userFindManyMock,
        findUnique: userFindUniqueMock,
        update: userUpdateMock,
      },
    } as unknown as PrismaClient);
  });

  describe('.createWithPassword', () => {
    describe('having a user with a password to persist', () => {
      describe('when called', () => {
        let result: unknown;
        let userFixture: UserWithPasswordToPersist;

        beforeAll(async () => {
          userFixture = userWithPasswordToPersist();
          userCreateMock.mockResolvedValueOnce(
            userRow(UserFixtures.any, userFixture.passwordHash),
          );

          result =
            await userPersistencePrismaAdapter.createWithPassword(userFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.create() with the user and its credential in one nested create', () => {
          expect(userCreateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              email: 'jsmith@example.com',
              id: userFixture.id,
              passwordCredential: {
                create: {
                  passwordHash: UserFixtures.anyPasswordHash,
                },
              },
              roles: ['admin', 'member'],
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter fields on email', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['email'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter index User_email_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'User_email_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target array on email', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['email'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string User_email_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'User_email_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string email', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'email',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter fields of another constraint', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['id'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter index of another constraint', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'User_pkey',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target array of another constraint', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['id'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string of another constraint', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'User_pkey',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 without a field target', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 1,
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2025', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2025', {
            modelName: 'User',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserNotFoundError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects another known request error', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2034', {
            modelName: 'User',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects an error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');
          userCreateMock.mockRejectedValueOnce(errorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error unchanged', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and prisma rejects a non-error', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userCreateMock.mockRejectedValueOnce('database down');

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithPassword(
              userWithPasswordToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with an error caused by the rejection', () => {
          expect(thrown).toBeInstanceOf(Error);
          expect((thrown as Error).cause).toBe('database down');
        });
      });
    });
  });

  describe('.createWithOAuthIdentity', () => {
    describe('having a user with an OAuth identity to persist', () => {
      describe('when called', () => {
        let result: unknown;
        let userFixture: UserWithOAuthIdentityToPersist;

        beforeAll(async () => {
          userFixture = userWithOAuthIdentityToPersist();
          userCreateMock.mockResolvedValueOnce(
            userRow(UserFixtures.withOAuthIdentity, null),
          );

          result =
            await userPersistencePrismaAdapter.createWithOAuthIdentity(
              userFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.create() with the user and its identity in one nested create', () => {
          expect(userCreateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              email: 'jsmith@example.com',
              emailVerified: true,
              id: userFixture.id,
              oauthIdentities: {
                create: {
                  id: UserFixtures.anyOAuthIdentity.id,
                  issuer: UserFixtures.anyOAuthIdentity.issuer,
                  subject: UserFixtures.anyOAuthIdentity.subject,
                },
              },
              roles: ['admin', 'member'],
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter fields on email', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['email'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter index User_email_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'User_email_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target array on email', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['email'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string User_email_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'User_email_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string email', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'email',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserEmailAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserEmailAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter fields on issuer and subject', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['subject', 'issuer'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter index OAuthIdentity_issuer_subject_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'OAuthIdentity_issuer_subject_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target array on issuer and subject', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['issuer', 'subject'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string OAuthIdentity_issuer_subject_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'OAuthIdentity_issuer_subject_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter fields on userId and issuer', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['userId', 'issuer'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter index OAuthIdentity_userId_issuer_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'OAuthIdentity_userId_issuer_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target array on userId and issuer', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['userId', 'issuer'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target string OAuthIdentity_userId_issuer_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'OAuthIdentity_userId_issuer_key',
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with driver adapter fields on issuer only', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['issuer'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects P2002 with a target array on issuer only', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['issuer'],
          });
          userCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects an error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');
          userCreateMock.mockRejectedValueOnce(errorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.createWithOAuthIdentity(
              userWithOAuthIdentityToPersist(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error unchanged', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.setPassword', () => {
    describe('having a user id and a password hash', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userUpdateMock.mockResolvedValueOnce(
            userRow(UserFixtures.any, UserFixtures.anyPasswordHash),
          );

          result = await userPersistencePrismaAdapter.setPassword(
            UserFixtures.any.id,
            UserFixtures.anyPasswordHash,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.update() upserting the credential', () => {
          expect(userUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              passwordCredential: {
                upsert: {
                  create: {
                    passwordHash: UserFixtures.anyPasswordHash,
                  },
                  update: {
                    passwordHash: UserFixtures.anyPasswordHash,
                  },
                },
              },
            },
            where: {
              id: UserFixtures.any.id,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and prisma rejects P2025', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2025', {
            modelName: 'User',
          });
          userUpdateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.setPassword(
              UserFixtures.any.id,
              UserFixtures.anyPasswordHash,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserNotFoundError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects an error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');
          userUpdateMock.mockRejectedValueOnce(errorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.setPassword(
              UserFixtures.any.id,
              UserFixtures.anyPasswordHash,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error unchanged', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.linkOAuthIdentity', () => {
    describe('having a user id and an OAuth identity', () => {
      describe('when called, and the identity is not stored', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockResolvedValueOnce({
            ...UserFixtures.anyOAuthIdentity,
            userId: UserFixtures.any.id,
          });

          result = await userPersistencePrismaAdapter.linkOAuthIdentity(
            UserFixtures.any.id,
            UserFixtures.anyOAuthIdentity,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call $transaction() once with a callback', () => {
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
          );
        });

        it('should call transaction user.findUnique() by id', () => {
          expect(transactionUserFindUniqueMock).toHaveBeenCalledExactlyOnceWith(
            {
              select: {
                id: true,
              },
              where: {
                id: UserFixtures.any.id,
              },
            },
          );
        });

        it('should call transaction oAuthIdentity.findUnique() by issuer and subject', () => {
          expect(oAuthIdentityFindUniqueMock).toHaveBeenCalledExactlyOnceWith({
            where: {
              issuer_subject: {
                issuer: UserFixtures.anyOAuthIdentity.issuer,
                subject: UserFixtures.anyOAuthIdentity.subject,
              },
            },
          });
        });

        it('should call transaction oAuthIdentity.create() with the identity', () => {
          expect(oAuthIdentityCreateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              id: UserFixtures.anyOAuthIdentity.id,
              issuer: UserFixtures.anyOAuthIdentity.issuer,
              subject: UserFixtures.anyOAuthIdentity.subject,
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the user is not stored', () => {
        let thrown: unknown;

        beforeAll(async () => {
          transactionUserFindUniqueMock.mockResolvedValueOnce(null);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call transaction oAuthIdentity.findUnique()', () => {
          expect(oAuthIdentityFindUniqueMock).not.toHaveBeenCalled();
        });

        it('should not call transaction oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).not.toHaveBeenCalled();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });
      });

      describe('when called, and the identity is stored for the same user', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce({
            ...UserFixtures.anyOAuthIdentity,
            userId: UserFixtures.any.id,
          });

          result = await userPersistencePrismaAdapter.linkOAuthIdentity(
            UserFixtures.any.id,
            UserFixtures.anyOAuthIdentity,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call transaction oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the identity is stored for another user', () => {
        let thrown: unknown;

        beforeAll(async () => {
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce({
            ...UserFixtures.anyOAuthIdentity,
            userId: '20000000-0000-4000-8000-000000000002',
          });

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call transaction oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).not.toHaveBeenCalled();
        });

        it('should throw OAuthIdentityAlreadyUsedError', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with driver adapter fields on userId and issuer', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['userId', 'issuer'],
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with driver adapter index OAuthIdentity_userId_issuer_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'OAuthIdentity_userId_issuer_key',
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with a target array on userId and issuer', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['userId', 'issuer'],
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with a target string OAuthIdentity_userId_issuer_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'OAuthIdentity_userId_issuer_key',
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with driver adapter fields on issuer and subject', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['subject', 'issuer'],
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with driver adapter index OAuthIdentity_issuer_subject_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            index: 'OAuthIdentity_issuer_subject_key',
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with a target array on issuer and subject', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: ['issuer', 'subject'],
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with a target string OAuthIdentity_issuer_subject_key', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2002', {
            target: 'OAuthIdentity_issuer_subject_key',
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIdentityAlreadyUsedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and the identity is not stored, and prisma rejects P2002 with driver adapter fields of another constraint', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['id'],
          });
          transactionUserFindUniqueMock.mockResolvedValueOnce({
            id: UserFixtures.any.id,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the prisma error unchanged', () => {
          expect(thrown).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and $transaction() rejects an error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');
          transactionMock.mockRejectedValueOnce(errorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error unchanged', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having user ids', () => {
      let idsFixture: string[];

      beforeAll(() => {
        idsFixture = [
          UserFixtures.any.id,
          UserFixtures.withEmailVerifiedFalse.id,
        ];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryRawMock.mockResolvedValueOnce([{ id: UserFixtures.any.id }]);

          result = await userPersistencePrismaAdapter.deleteMany(idsFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call $queryRaw() with a DELETE returning the removed ids', () => {
          expect(queryRawMock).toHaveBeenCalledExactlyOnceWith(
            [
              'DELETE FROM "User" WHERE "id" = ANY(',
              '::uuid[]) RETURNING "id"',
            ],
            idsFixture,
          );
        });

        it('should return the removed ids', () => {
          expect(result).toStrictEqual([UserFixtures.any.id]);
        });
      });
    });
  });

  describe('.find', () => {
    describe.each<[string, UserFindCriteria, unknown[]]>([
      [
        'no filters',
        {
          email: undefined,
          emailLike: undefined,
          id: undefined,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
        [],
      ],
      [
        'an id and an email',
        {
          email: UserFixtures.any.email,
          emailLike: undefined,
          id: UserFixtures.any.id,
          ids: undefined,
          limit: 10,
          offset: 0,
        },
        [{ id: UserFixtures.any.id }, { email: UserFixtures.any.email }],
      ],
      [
        'ids and an emailLike',
        {
          email: undefined,
          emailLike: 'smith',
          id: undefined,
          ids: [UserFixtures.any.id],
          limit: 10,
          offset: 0,
        },
        [
          { id: { in: [UserFixtures.any.id] } },
          { email: { contains: 'smith' } },
        ],
      ],
      [
        'an emailLike with LIKE special characters',
        {
          email: undefined,
          emailLike: 'j_smith%',
          id: undefined,
          ids: undefined,
          limit: 20,
          offset: 40,
        },
        [{ email: { contains: 'j\\_smith\\%' } }],
      ],
    ])(
      'having criteria with %s',
      (
        _: string,
        criteriaFixture: UserFindCriteria,
        expectedFilters: unknown[],
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            userFindManyMock.mockResolvedValueOnce([
              userRow(UserFixtures.withOAuthIdentity, null),
            ]);

            result = await userPersistencePrismaAdapter.find(criteriaFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call user.findMany() ordered by email and paginated', () => {
            expect(userFindManyMock).toHaveBeenCalledExactlyOnceWith({
              include: USER_INCLUDE_FIXTURE,
              orderBy: {
                email: 'asc',
              },
              skip: criteriaFixture.offset,
              take: criteriaFixture.limit,
              where: {
                AND: expectedFilters,
              },
            });
          });

          it('should return the users', () => {
            expect(result).toStrictEqual([
              {
                ...UserFixtures.withOAuthIdentity,
                passwordSet: false,
              },
            ]);
          });
        });
      },
    );
  });

  describe('.findById', () => {
    describe('having a user id', () => {
      describe('when called, and a user with a credential and an identity is found', () => {
        let result: unknown;
        let userFixture: UserWithCredentialVersion;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;
          userFindUniqueMock.mockResolvedValueOnce(
            userRow(userFixture, UserFixtures.anyPasswordHash),
          );

          result = await userPersistencePrismaAdapter.findById(
            UserFixtures.any.id,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.findUnique() including identities and the credential', () => {
          expect(userFindUniqueMock).toHaveBeenCalledExactlyOnceWith({
            include: USER_INCLUDE_FIXTURE,
            where: {
              id: UserFixtures.any.id,
            },
          });
        });

        it('should return the user with passwordSet and identities, and without the hash and timestamps', () => {
          expect(result).toStrictEqual(userFixture);
        });
      });

      describe('when called, and a user without a credential is found', () => {
        let result: unknown;
        let userFixture: UserWithCredentialVersion;

        beforeAll(async () => {
          userFixture = {
            ...UserFixtures.withOAuthIdentity,
            passwordSet: false,
          };
          userFindUniqueMock.mockResolvedValueOnce(userRow(userFixture, null));

          result = await userPersistencePrismaAdapter.findById(
            UserFixtures.any.id,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the user with passwordSet false', () => {
          expect(result).toStrictEqual(userFixture);
        });
      });

      describe('when called, and no user is found', () => {
        let result: unknown;

        beforeAll(async () => {
          userFindUniqueMock.mockResolvedValueOnce(null);

          result = await userPersistencePrismaAdapter.findById(
            UserFixtures.any.id,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.findByEmail', () => {
    describe('having an email', () => {
      describe('when called, and a user with a credential and an identity is found', () => {
        let result: unknown;
        let userFixture: UserWithCredentialVersion;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;
          userFindUniqueMock.mockResolvedValueOnce(
            userRow(userFixture, UserFixtures.anyPasswordHash),
          );

          result = await userPersistencePrismaAdapter.findByEmail(
            UserFixtures.any.email,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.findUnique() including identities and the credential', () => {
          expect(userFindUniqueMock).toHaveBeenCalledExactlyOnceWith({
            include: USER_INCLUDE_FIXTURE,
            where: {
              email: UserFixtures.any.email,
            },
          });
        });

        it('should return the user with passwordSet and identities, and without the hash and timestamps', () => {
          expect(result).toStrictEqual(userFixture);
        });
      });

      describe('when called, and a user without a credential is found', () => {
        let result: unknown;
        let userFixture: UserWithCredentialVersion;

        beforeAll(async () => {
          userFixture = {
            ...UserFixtures.withOAuthIdentity,
            passwordSet: false,
          };
          userFindUniqueMock.mockResolvedValueOnce(userRow(userFixture, null));

          result = await userPersistencePrismaAdapter.findByEmail(
            UserFixtures.any.email,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the user with passwordSet false', () => {
          expect(result).toStrictEqual(userFixture);
        });
      });

      describe('when called, and no user is found', () => {
        let result: unknown;

        beforeAll(async () => {
          userFindUniqueMock.mockResolvedValueOnce(null);

          result = await userPersistencePrismaAdapter.findByEmail(
            UserFixtures.any.email,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.findByOAuthIdentity', () => {
    describe('having an issuer and a subject', () => {
      describe('when called, and a user with a credential and an identity is found', () => {
        let result: unknown;
        let userFixture: UserWithCredentialVersion;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;
          userFindFirstMock.mockResolvedValueOnce(
            userRow(userFixture, UserFixtures.anyPasswordHash),
          );

          result = await userPersistencePrismaAdapter.findByOAuthIdentity(
            UserFixtures.anyIssuer,
            UserFixtures.anySubject,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.findUnique() including identities and the credential', () => {
          expect(userFindFirstMock).toHaveBeenCalledExactlyOnceWith({
            include: USER_INCLUDE_FIXTURE,
            where: {
              oauthIdentities: {
                some: {
                  issuer: UserFixtures.anyIssuer,
                  subject: UserFixtures.anySubject,
                },
              },
            },
          });
        });

        it('should return the user with passwordSet and identities, and without the hash and timestamps', () => {
          expect(result).toStrictEqual(userFixture);
        });
      });

      describe('when called, and a user without a credential is found', () => {
        let result: unknown;
        let userFixture: UserWithCredentialVersion;

        beforeAll(async () => {
          userFixture = {
            ...UserFixtures.withOAuthIdentity,
            passwordSet: false,
          };
          userFindFirstMock.mockResolvedValueOnce(userRow(userFixture, null));

          result = await userPersistencePrismaAdapter.findByOAuthIdentity(
            UserFixtures.anyIssuer,
            UserFixtures.anySubject,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the user with passwordSet false', () => {
          expect(result).toStrictEqual(userFixture);
        });
      });

      describe('when called, and no user is found', () => {
        let result: unknown;

        beforeAll(async () => {
          userFindFirstMock.mockResolvedValueOnce(null);

          result = await userPersistencePrismaAdapter.findByOAuthIdentity(
            UserFixtures.anyIssuer,
            UserFixtures.anySubject,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.findPasswordCredentialByEmail', () => {
    describe('having an email', () => {
      describe('when called, and a user with a credential is found', () => {
        let credentialFixture: PasswordCredential;
        let result: unknown;

        beforeAll(async () => {
          credentialFixture = {
            passwordHash: UserFixtures.anyPasswordHash,
            user: UserFixtures.withOAuthIdentity,
          };
          transactionUserFindUniqueMock.mockResolvedValueOnce(
            userRow(credentialFixture.user, credentialFixture.passwordHash),
          );

          result =
            await userPersistencePrismaAdapter.findPasswordCredentialByEmail(
              UserFixtures.any.email,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call $transaction() once with the repeatable read isolation level', () => {
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
            {
              isolationLevel: 'RepeatableRead',
            },
          );
        });

        it('should call user.findUnique() once by email in the transaction, including identities and the credential', () => {
          expect(transactionUserFindUniqueMock).toHaveBeenCalledExactlyOnceWith(
            {
              include: USER_INCLUDE_FIXTURE,
              where: {
                email: UserFixtures.any.email,
              },
            },
          );
        });

        it('should not call user.findFirst()', () => {
          expect(userFindFirstMock).not.toHaveBeenCalled();
        });

        it('should return the password hash and the user with its credential version', () => {
          expect(result).toStrictEqual(credentialFixture);
        });
      });

      describe('when called, and a user without a credential is found', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserFindUniqueMock.mockResolvedValueOnce(
            userRow(UserFixtures.withPasswordSetFalse, null),
          );

          result =
            await userPersistencePrismaAdapter.findPasswordCredentialByEmail(
              UserFixtures.any.email,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });

      describe('when called, and no user is found', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserFindUniqueMock.mockResolvedValueOnce(null);

          result =
            await userPersistencePrismaAdapter.findPasswordCredentialByEmail(
              UserFixtures.any.email,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.replaceEmailVerificationToken', () => {
    describe('having a user id, a token hash, and an expiry', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          emailVerificationTokenUpsertMock.mockResolvedValueOnce({});

          result =
            await userPersistencePrismaAdapter.replaceEmailVerificationToken(
              UserFixtures.any.id,
              UserFixtures.anyEmailVerificationTokenHash,
              UserFixtures.anyEmailVerificationExpiresAt,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call emailVerificationToken.upsert() keyed by the user id', () => {
          expect(
            emailVerificationTokenUpsertMock,
          ).toHaveBeenCalledExactlyOnceWith({
            create: {
              expiresAt: UserFixtures.anyEmailVerificationExpiresAt,
              tokenHash: UserFixtures.anyEmailVerificationTokenHash,
              userId: UserFixtures.any.id,
            },
            update: {
              expiresAt: UserFixtures.anyEmailVerificationExpiresAt,
              tokenHash: UserFixtures.anyEmailVerificationTokenHash,
            },
            where: {
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and prisma rejects P2003', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2003', {
            modelName: 'EmailVerificationToken',
          });
          emailVerificationTokenUpsertMock.mockRejectedValueOnce(
            prismaErrorFixture,
          );

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.replaceEmailVerificationToken(
              UserFixtures.any.id,
              UserFixtures.anyEmailVerificationTokenHash,
              UserFixtures.anyEmailVerificationExpiresAt,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserNotFoundError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects an error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('Database is unavailable');
          emailVerificationTokenUpsertMock.mockRejectedValueOnce(errorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.replaceEmailVerificationToken(
              UserFixtures.any.id,
              UserFixtures.anyEmailVerificationTokenHash,
              UserFixtures.anyEmailVerificationExpiresAt,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.takeOverWithOAuthIdentity', () => {
    describe('having an unverified user id and an identity', () => {
      describe('when called, and the identity is not stored', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserUpdateManyMock.mockResolvedValueOnce({ count: 1 });
          passwordCredentialDeleteManyMock.mockResolvedValueOnce({ count: 1 });
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 1,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockResolvedValueOnce({});

          result = await userPersistencePrismaAdapter.takeOverWithOAuthIdentity(
            UserFixtures.any.id,
            UserFixtures.anyOAuthIdentity,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call user.updateMany() to verify the user only while it is unverified', () => {
          expect(transactionUserUpdateManyMock).toHaveBeenCalledExactlyOnceWith(
            {
              data: {
                emailVerified: true,
              },
              where: {
                emailVerified: false,
                id: UserFixtures.any.id,
              },
            },
          );
        });

        it('should call passwordCredential.deleteMany() for the user', () => {
          expect(
            passwordCredentialDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should call emailVerificationToken.deleteMany() for the user', () => {
          expect(
            emailVerificationTokenDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should call oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              id: UserFixtures.anyOAuthIdentity.id,
              issuer: UserFixtures.anyOAuthIdentity.issuer,
              subject: UserFixtures.anyOAuthIdentity.subject,
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });

      describe('when called, and the identity is already linked to the user', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserUpdateManyMock.mockResolvedValueOnce({ count: 1 });
          passwordCredentialDeleteManyMock.mockResolvedValueOnce({ count: 1 });
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 0,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce({
            ...UserFixtures.anyOAuthIdentity,
            userId: UserFixtures.any.id,
          });

          result = await userPersistencePrismaAdapter.takeOverWithOAuthIdentity(
            UserFixtures.any.id,
            UserFixtures.anyOAuthIdentity,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).not.toHaveBeenCalled();
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });

      describe('when called, and the user is already verified', () => {
        let result: unknown;

        beforeAll(async () => {
          transactionUserUpdateManyMock.mockResolvedValueOnce({ count: 0 });

          result = await userPersistencePrismaAdapter.takeOverWithOAuthIdentity(
            UserFixtures.any.id,
            UserFixtures.anyOAuthIdentity,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call passwordCredential.deleteMany()', () => {
          expect(passwordCredentialDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not call oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });

      describe('when called, and the identity is linked to another user', () => {
        let thrown: unknown;

        beforeAll(async () => {
          transactionUserUpdateManyMock.mockResolvedValueOnce({ count: 1 });
          passwordCredentialDeleteManyMock.mockResolvedValueOnce({ count: 1 });
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 0,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce({
            ...UserFixtures.anyOAuthIdentity,
            userId: '20000000-0000-4000-8000-000000000002',
          });

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.takeOverWithOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oAuthIdentity.create()', () => {
          expect(oAuthIdentityCreateMock).not.toHaveBeenCalled();
        });

        it('should throw OAuthIdentityAlreadyUsedError', () => {
          expect(thrown).toBeInstanceOf(OAuthIdentityAlreadyUsedError);
        });
      });

      describe('when called, and the user already has an identity at the issuer', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = uniqueConstraintError({
            fields: ['userId', 'issuer'],
          });
          transactionUserUpdateManyMock.mockResolvedValueOnce({ count: 1 });
          passwordCredentialDeleteManyMock.mockResolvedValueOnce({ count: 1 });
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 0,
          });
          oAuthIdentityFindUniqueMock.mockResolvedValueOnce(null);
          oAuthIdentityCreateMock.mockRejectedValueOnce(prismaErrorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.takeOverWithOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyOAuthIdentity,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw OAuthIssuerAlreadyLinkedError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(OAuthIssuerAlreadyLinkedError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });
    });
  });

  describe('.replacePasswordResetToken', () => {
    describe('having a user id, a token hash, and an expiry', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordResetTokenUpsertMock.mockResolvedValueOnce({});

          result = await userPersistencePrismaAdapter.replacePasswordResetToken(
            UserFixtures.any.id,
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordResetExpiresAt,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordResetToken.upsert() keyed by the user id', () => {
          expect(passwordResetTokenUpsertMock).toHaveBeenCalledExactlyOnceWith({
            create: {
              expiresAt: UserFixtures.anyPasswordResetExpiresAt,
              tokenHash: UserFixtures.anyPasswordResetTokenHash,
              userId: UserFixtures.any.id,
            },
            update: {
              expiresAt: UserFixtures.anyPasswordResetExpiresAt,
              tokenHash: UserFixtures.anyPasswordResetTokenHash,
            },
            where: {
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and prisma rejects P2003', () => {
        let prismaErrorFixture: Prisma.PrismaClientKnownRequestError;
        let thrown: unknown;

        beforeAll(async () => {
          prismaErrorFixture = knownRequestError('P2003', {
            modelName: 'PasswordResetToken',
          });
          passwordResetTokenUpsertMock.mockRejectedValueOnce(
            prismaErrorFixture,
          );

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.replacePasswordResetToken(
              UserFixtures.any.id,
              UserFixtures.anyPasswordResetTokenHash,
              UserFixtures.anyPasswordResetExpiresAt,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserNotFoundError caused by the prisma error', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
          expect((thrown as Error).cause).toBe(prismaErrorFixture);
        });
      });

      describe('when called, and prisma rejects an error', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('Database is unavailable');
          passwordResetTokenUpsertMock.mockRejectedValueOnce(errorFixture);

          thrown = await rejectionOf(
            userPersistencePrismaAdapter.replacePasswordResetToken(
              UserFixtures.any.id,
              UserFixtures.anyPasswordResetTokenHash,
              UserFixtures.anyPasswordResetExpiresAt,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.resetPassword', () => {
    describe('having a token hash, a password hash, and the current time', () => {
      let nowFixture: Date;

      beforeAll(() => {
        nowFixture = new Date('2026-12-15T12:59:59.999Z');
      });

      describe('when called, and the token is live', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordResetTokenFindUniqueMock.mockResolvedValueOnce({
            expiresAt: UserFixtures.anyPasswordResetExpiresAt,
            tokenHash: UserFixtures.anyPasswordResetTokenHash,
            userId: UserFixtures.any.id,
          });
          passwordResetTokenDeleteManyMock.mockResolvedValueOnce({
            count: 1,
          });
          passwordCredentialUpsertMock.mockResolvedValueOnce({});
          transactionUserUpdateMock.mockResolvedValueOnce({});
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 1,
          });

          result = await userPersistencePrismaAdapter.resetPassword(
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordResetToken.findUnique() by the hash', () => {
          expect(
            passwordResetTokenFindUniqueMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              tokenHash: UserFixtures.anyPasswordResetTokenHash,
            },
          });
        });

        it('should call passwordResetToken.deleteMany() by the hash', () => {
          expect(
            passwordResetTokenDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              tokenHash: UserFixtures.anyPasswordResetTokenHash,
            },
          });
        });

        it('should call passwordCredential.upsert() with the password hash', () => {
          expect(passwordCredentialUpsertMock).toHaveBeenCalledExactlyOnceWith({
            create: {
              passwordHash: UserFixtures.anyPasswordHash,
              userId: UserFixtures.any.id,
            },
            update: {
              passwordHash: UserFixtures.anyPasswordHash,
            },
            where: {
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should call user.update() to mark the email verified', () => {
          expect(transactionUserUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              emailVerified: true,
            },
            where: {
              id: UserFixtures.any.id,
            },
          });
        });

        it('should call emailVerificationToken.deleteMany() for the user', () => {
          expect(
            emailVerificationTokenDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              userId: UserFixtures.any.id,
            },
          });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });

      describe('when called, and the token is not stored', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordResetTokenFindUniqueMock.mockResolvedValueOnce(null);

          result = await userPersistencePrismaAdapter.resetPassword(
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call passwordResetToken.deleteMany()', () => {
          expect(passwordResetTokenDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not call passwordCredential.upsert()', () => {
          expect(passwordCredentialUpsertMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });

      describe('when called, and the token expires at the current time', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordResetTokenFindUniqueMock.mockResolvedValueOnce({
            expiresAt: nowFixture,
            tokenHash: UserFixtures.anyPasswordResetTokenHash,
            userId: UserFixtures.any.id,
          });

          result = await userPersistencePrismaAdapter.resetPassword(
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call passwordResetToken.deleteMany()', () => {
          expect(passwordResetTokenDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not call passwordCredential.upsert()', () => {
          expect(passwordCredentialUpsertMock).not.toHaveBeenCalled();
        });

        it('should not call user.update()', () => {
          expect(transactionUserUpdateMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });

      describe('when called, and a concurrent call deleted the token first', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordResetTokenFindUniqueMock.mockResolvedValueOnce({
            expiresAt: UserFixtures.anyPasswordResetExpiresAt,
            tokenHash: UserFixtures.anyPasswordResetTokenHash,
            userId: UserFixtures.any.id,
          });
          passwordResetTokenDeleteManyMock.mockResolvedValueOnce({
            count: 0,
          });

          result = await userPersistencePrismaAdapter.resetPassword(
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call passwordCredential.upsert()', () => {
          expect(passwordCredentialUpsertMock).not.toHaveBeenCalled();
        });

        it('should not call user.update()', () => {
          expect(transactionUserUpdateMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.verifyEmail', () => {
    describe('having a token hash and the current time', () => {
      let nowFixture: Date;

      beforeAll(() => {
        nowFixture = new Date('2026-12-15T11:59:59.999Z');
      });

      describe('when called, and the token is live', () => {
        let result: unknown;

        beforeAll(async () => {
          emailVerificationTokenFindUniqueMock.mockResolvedValueOnce({
            expiresAt: UserFixtures.anyEmailVerificationExpiresAt,
            tokenHash: UserFixtures.anyEmailVerificationTokenHash,
            userId: UserFixtures.any.id,
          });
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 1,
          });
          transactionUserUpdateMock.mockResolvedValueOnce({});

          result = await userPersistencePrismaAdapter.verifyEmail(
            UserFixtures.anyEmailVerificationTokenHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call emailVerificationToken.findUnique() by the hash', () => {
          expect(
            emailVerificationTokenFindUniqueMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              tokenHash: UserFixtures.anyEmailVerificationTokenHash,
            },
          });
        });

        it('should call emailVerificationToken.deleteMany() by the hash', () => {
          expect(
            emailVerificationTokenDeleteManyMock,
          ).toHaveBeenCalledExactlyOnceWith({
            where: {
              tokenHash: UserFixtures.anyEmailVerificationTokenHash,
            },
          });
        });

        it('should call user.update() to mark the email verified', () => {
          expect(transactionUserUpdateMock).toHaveBeenCalledExactlyOnceWith({
            data: {
              emailVerified: true,
            },
            where: {
              id: UserFixtures.any.id,
            },
          });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });

      describe('when called, and the token is not stored', () => {
        let result: unknown;

        beforeAll(async () => {
          emailVerificationTokenFindUniqueMock.mockResolvedValueOnce(null);

          result = await userPersistencePrismaAdapter.verifyEmail(
            UserFixtures.anyEmailVerificationTokenHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call emailVerificationToken.deleteMany()', () => {
          expect(emailVerificationTokenDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });

      describe('when called, and the token expires at the current time', () => {
        let result: unknown;

        beforeAll(async () => {
          emailVerificationTokenFindUniqueMock.mockResolvedValueOnce({
            expiresAt: nowFixture,
            tokenHash: UserFixtures.anyEmailVerificationTokenHash,
            userId: UserFixtures.any.id,
          });

          result = await userPersistencePrismaAdapter.verifyEmail(
            UserFixtures.anyEmailVerificationTokenHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call emailVerificationToken.deleteMany()', () => {
          expect(emailVerificationTokenDeleteManyMock).not.toHaveBeenCalled();
        });

        it('should not call user.update()', () => {
          expect(transactionUserUpdateMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });

      describe('when called, and a concurrent call deleted the token first', () => {
        let result: unknown;

        beforeAll(async () => {
          emailVerificationTokenFindUniqueMock.mockResolvedValueOnce({
            expiresAt: UserFixtures.anyEmailVerificationExpiresAt,
            tokenHash: UserFixtures.anyEmailVerificationTokenHash,
            userId: UserFixtures.any.id,
          });
          emailVerificationTokenDeleteManyMock.mockResolvedValueOnce({
            count: 0,
          });

          result = await userPersistencePrismaAdapter.verifyEmail(
            UserFixtures.anyEmailVerificationTokenHash,
            nowFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call user.update()', () => {
          expect(transactionUserUpdateMock).not.toHaveBeenCalled();
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });
});

import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { type PasswordCredentialFindQuery } from '../../../application/models/PasswordCredentialFindQuery.js';
import { type UserWithCredentialVersion } from '../../../domain/models/UserWithCredentialVersion.js';
import { type UserRow } from '../models/UserRow.js';
import { PasswordCredentialPersistencePrismaAdapter } from './PasswordCredentialPersistencePrismaAdapter.js';

function buildPasswordCredentialRow(
  user: UserWithCredentialVersion,
  passwordHash: string,
): Prisma.PasswordCredentialGetPayload<object> & { user: UserRow } {
  return {
    passwordHash,
    user: {
      created_at: new Date('2026-12-09T00:00:00.000Z'),
      credentialVersion: user.credentialVersion,
      email: user.email,
      emailVerified: user.emailVerified,
      id: user.id,
      oauthIdentities: [],
      passwordCredential: { passwordHash, userId: user.id },
      roles: [...user.roles],
      updated_at: new Date('2026-12-09T00:00:00.000Z'),
    },
    userId: user.id,
  };
}

describe(PasswordCredentialPersistencePrismaAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let passwordCredentialPersistencePrismaAdapter: PasswordCredentialPersistencePrismaAdapter;
  let queryFixture: PasswordCredentialFindQuery;
  let transactionMock: ReturnType<typeof vitest.fn>;

  beforeAll(() => {
    findManyMock = vitest.fn();
    queryFixture = { filters: { userEmail: UserFixtures.any.email } };
    transactionMock = vitest
      .fn()
      .mockImplementation(
        async (
          callback: (transaction: unknown) => Promise<unknown>,
        ): Promise<unknown> =>
          callback({ passwordCredential: { findMany: findManyMock } }),
      );

    passwordCredentialPersistencePrismaAdapter =
      new PasswordCredentialPersistencePrismaAdapter({
        $transaction: transactionMock,
      } as unknown as PrismaClient);
  });

  describe('.findMany', () => {
    describe('having a user email', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            buildPasswordCredentialRow(
              UserFixtures.any,
              UserFixtures.anyPasswordHash,
            ),
          ]);

          result =
            await passwordCredentialPersistencePrismaAdapter.findMany(
              queryFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call $transaction() once with the repeatable read isolation level', () => {
          expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
            { isolationLevel: 'RepeatableRead' },
          );
        });

        it('should call passwordCredential.findMany() in the transaction, including the user', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
            include: {
              user: {
                include: {
                  oauthIdentities: { orderBy: { issuer: 'asc' } },
                  passwordCredential: true,
                },
              },
            },
            where: { user: { email: UserFixtures.any.email } },
          });
        });

        it('should return the password hash and the user with its credential version', () => {
          expect(result).toStrictEqual([UserFixtures.anyPasswordCredential]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a user email', () => {
      describe('when called, and a credential matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([
            buildPasswordCredentialRow(
              UserFixtures.any,
              UserFixtures.anyPasswordHash,
            ),
          ]);

          result =
            await passwordCredentialPersistencePrismaAdapter.findOne(
              queryFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the credential', () => {
          expect(result).toStrictEqual(UserFixtures.anyPasswordCredential);
        });
      });

      describe('when called, and no credential matches', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce([]);

          result =
            await passwordCredentialPersistencePrismaAdapter.findOne(
              queryFixture,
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
});

import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type EmailVerificationToken as PrismaEmailVerificationToken,
  type OAuthIdentity as PrismaOAuthIdentity,
  type PasswordResetToken as PrismaPasswordResetToken,
  Prisma,
  type PrismaClient,
  type UserRole as PrismaUserRole,
} from '../../../../generated/prisma/client.js';
import { OAuthIdentityAlreadyUsedError } from '../../../application/models/OAuthIdentityAlreadyUsedError.js';
import { OAuthIssuerAlreadyLinkedError } from '../../../application/models/OAuthIssuerAlreadyLinkedError.js';
import { type PasswordCredential } from '../../../application/models/PasswordCredential.js';
import { UserEmailAlreadyUsedError } from '../../../application/models/UserEmailAlreadyUsedError.js';
import { type UserFindCriteria } from '../../../application/models/UserFindCriteria.js';
import { UserNotFoundError } from '../../../application/models/UserNotFoundError.js';
import { type UserWithOAuthIdentityToPersist } from '../../../application/models/UserWithOAuthIdentityToPersist.js';
import { type UserWithPasswordToPersist } from '../../../application/models/UserWithPasswordToPersist.js';
import { type UserPersistenceOutputPort } from '../../../application/ports/UserPersistenceOutputPort.js';
import { type OAuthIdentity } from '../../../domain/models/OAuthIdentity.js';
import { UserRole } from '../../../domain/models/UserRole.js';
import { type UserWithCredentialVersion } from '../../../domain/models/UserWithCredentialVersion.js';
import { escapeLikePattern } from '../calculations/escapeLikePattern.js';

type UniqueConstraint = 'email' | 'issuerSubject' | 'userIssuer';

const UNIQUE_CONSTRAINTS: Readonly<
  Record<UniqueConstraint, { fields: readonly string[]; index: string }>
> = {
  email: {
    fields: ['email'],
    index: 'User_email_key',
  },
  issuerSubject: {
    fields: ['issuer', 'subject'],
    index: 'OAuthIdentity_issuer_subject_key',
  },
  userIssuer: {
    fields: ['userId', 'issuer'],
    index: 'OAuthIdentity_userId_issuer_key',
  },
};

const USER_INCLUDE: {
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

type UserRow = Prisma.UserGetPayload<{ include: typeof USER_INCLUDE }>;

const USER_ROLES: Readonly<Record<PrismaUserRole, UserRole>> = {
  admin: UserRole.admin,
  member: UserRole.member,
};

@injectable()
export class UserPersistencePrismaAdapter implements UserPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createWithOAuthIdentity(
    user: UserWithOAuthIdentityToPersist,
  ): Promise<void> {
    try {
      await this.#prismaClient.user.create({
        data: {
          email: user.email,
          emailVerified: true,
          id: user.id,
          oauthIdentities: {
            create: {
              id: user.identity.id,
              issuer: user.identity.issuer,
              subject: user.identity.subject,
            },
          },
          roles: [...user.roles],
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async createWithPassword(
    user: UserWithPasswordToPersist,
  ): Promise<void> {
    try {
      await this.#prismaClient.user.create({
        data: {
          email: user.email,
          id: user.id,
          passwordCredential: {
            create: {
              passwordHash: user.passwordHash,
            },
          },
          roles: [...user.roles],
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(ids: readonly string[]): Promise<string[]> {
    const rows: { id: string }[] = await this.#prismaClient.$queryRaw<
      { id: string }[]
    >`DELETE FROM "User" WHERE "id" = ANY(${[...ids]}::uuid[]) RETURNING "id"`;

    return rows.map((row: { id: string }): string => row.id);
  }

  public async find(
    criteria: UserFindCriteria,
  ): Promise<UserWithCredentialVersion[]> {
    const rows: UserRow[] = await this.#prismaClient.user.findMany({
      include: USER_INCLUDE,
      orderBy: {
        email: 'asc',
      },
      skip: criteria.offset,
      take: criteria.limit,
      where: {
        AND: this.#buildUserFilters(criteria),
      },
    });

    return rows.map((row: UserRow): UserWithCredentialVersion =>
      this.#toUser(row),
    );
  }

  public async findByEmail(
    email: string,
  ): Promise<UserWithCredentialVersion | null> {
    const row: UserRow | null = await this.#prismaClient.user.findUnique({
      include: USER_INCLUDE,
      where: {
        email,
      },
    });

    return row === null ? null : this.#toUser(row);
  }

  public async findById(id: string): Promise<UserWithCredentialVersion | null> {
    const row: UserRow | null = await this.#prismaClient.user.findUnique({
      include: USER_INCLUDE,
      where: {
        id,
      },
    });

    return row === null ? null : this.#toUser(row);
  }

  public async findByOAuthIdentity(
    issuer: string,
    subject: string,
  ): Promise<UserWithCredentialVersion | null> {
    const row: UserRow | null = await this.#prismaClient.user.findFirst({
      include: USER_INCLUDE,
      where: {
        oauthIdentities: {
          some: {
            issuer,
            subject,
          },
        },
      },
    });

    return row === null ? null : this.#toUser(row);
  }

  public async findPasswordCredentialByEmail(
    email: string,
  ): Promise<PasswordCredential | null> {
    const row: UserRow | null = await this.#prismaClient.$transaction(
      async (transaction: Prisma.TransactionClient): Promise<UserRow | null> =>
        transaction.user.findUnique({
          include: USER_INCLUDE,
          where: {
            email,
          },
        }),
      {
        isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
      },
    );

    if (row?.passwordCredential === null || row === null) {
      return null;
    }

    return {
      passwordHash: row.passwordCredential.passwordHash,
      user: this.#toUser(row),
    };
  }

  public async linkOAuthIdentity(
    userId: string,
    identity: OAuthIdentity,
  ): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          const user: { id: string } | null = await transaction.user.findUnique(
            {
              select: {
                id: true,
              },
              where: {
                id: userId,
              },
            },
          );

          if (user === null) {
            throw new UserNotFoundError();
          }

          await this.#linkOAuthIdentityInTransaction(
            transaction,
            userId,
            identity,
          );
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async replaceEmailVerificationToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    try {
      await this.#prismaClient.emailVerificationToken.upsert({
        create: {
          expiresAt,
          tokenHash,
          userId,
        },
        update: {
          expiresAt,
          tokenHash,
        },
        where: {
          userId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async replacePasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    try {
      await this.#prismaClient.passwordResetToken.upsert({
        create: {
          expiresAt,
          tokenHash,
          userId,
        },
        update: {
          expiresAt,
          tokenHash,
        },
        where: {
          userId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async resetPassword(
    tokenHash: string,
    passwordHash: string,
    now: Date,
  ): Promise<boolean> {
    return this.#prismaClient.$transaction(
      async (transaction: Prisma.TransactionClient): Promise<boolean> => {
        const token: PrismaPasswordResetToken | null =
          await transaction.passwordResetToken.findUnique({
            where: {
              tokenHash,
            },
          });

        if (token === null || token.expiresAt <= now) {
          return false;
        }

        const { count }: Prisma.BatchPayload =
          await transaction.passwordResetToken.deleteMany({
            where: {
              tokenHash,
            },
          });

        if (count === 0) {
          return false;
        }

        await transaction.passwordCredential.upsert({
          create: {
            passwordHash,
            userId: token.userId,
          },
          update: {
            passwordHash,
          },
          where: {
            userId: token.userId,
          },
        });
        await transaction.user.update({
          data: {
            emailVerified: true,
          },
          where: {
            id: token.userId,
          },
        });
        await transaction.emailVerificationToken.deleteMany({
          where: {
            userId: token.userId,
          },
        });

        return true;
      },
    );
  }

  public async setPassword(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    try {
      await this.#prismaClient.user.update({
        data: {
          passwordCredential: {
            upsert: {
              create: {
                passwordHash,
              },
              update: {
                passwordHash,
              },
            },
          },
        },
        where: {
          id: userId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async takeOverWithOAuthIdentity(
    userId: string,
    identity: OAuthIdentity,
  ): Promise<boolean> {
    try {
      return await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<boolean> => {
          const { count }: Prisma.BatchPayload =
            await transaction.user.updateMany({
              data: {
                emailVerified: true,
              },
              where: {
                emailVerified: false,
                id: userId,
              },
            });

          if (count === 0) {
            return false;
          }

          await transaction.passwordCredential.deleteMany({
            where: {
              userId,
            },
          });
          await transaction.emailVerificationToken.deleteMany({
            where: {
              userId,
            },
          });
          await this.#linkOAuthIdentityInTransaction(
            transaction,
            userId,
            identity,
          );

          return true;
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async verifyEmail(tokenHash: string, now: Date): Promise<boolean> {
    return this.#prismaClient.$transaction(
      async (transaction: Prisma.TransactionClient): Promise<boolean> => {
        const token: PrismaEmailVerificationToken | null =
          await transaction.emailVerificationToken.findUnique({
            where: {
              tokenHash,
            },
          });

        if (token === null || token.expiresAt <= now) {
          return false;
        }

        const { count }: Prisma.BatchPayload =
          await transaction.emailVerificationToken.deleteMany({
            where: {
              tokenHash,
            },
          });

        if (count === 0) {
          return false;
        }

        await transaction.user.update({
          data: {
            emailVerified: true,
          },
          where: {
            id: token.userId,
          },
        });

        return true;
      },
    );
  }

  #buildUserFilters(criteria: UserFindCriteria): Prisma.UserWhereInput[] {
    return [
      ...(criteria.id === undefined ? [] : [{ id: criteria.id }]),
      ...(criteria.ids === undefined
        ? []
        : [{ id: { in: [...criteria.ids] } }]),
      ...(criteria.email === undefined ? [] : [{ email: criteria.email }]),
      ...(criteria.emailLike === undefined
        ? []
        : [{ email: { contains: escapeLikePattern(criteria.emailLike) } }]),
    ];
  }

  #isStringArray(value: unknown): value is readonly string[] {
    return (
      Array.isArray(value) &&
      value.every((entry: unknown): boolean => typeof entry === 'string')
    );
  }

  async #linkOAuthIdentityInTransaction(
    transaction: Prisma.TransactionClient,
    userId: string,
    identity: OAuthIdentity,
  ): Promise<void> {
    const storedIdentity: PrismaOAuthIdentity | null =
      await transaction.oAuthIdentity.findUnique({
        where: {
          issuer_subject: {
            issuer: identity.issuer,
            subject: identity.subject,
          },
        },
      });

    if (storedIdentity !== null) {
      if (storedIdentity.userId === userId) {
        return;
      }

      throw new OAuthIdentityAlreadyUsedError();
    }

    await transaction.oAuthIdentity.create({
      data: {
        id: identity.id,
        issuer: identity.issuer,
        subject: identity.subject,
        userId,
      },
    });
  }

  #matchesFields(
    fields: readonly string[],
    constraint: UniqueConstraint,
  ): boolean {
    const expected: readonly string[] = UNIQUE_CONSTRAINTS[constraint].fields;

    return (
      fields.length === expected.length &&
      expected.every((field: string): boolean => fields.includes(field))
    );
  }

  #matchesUniqueConstraint(
    error: Prisma.PrismaClientKnownRequestError,
    constraint: UniqueConstraint,
  ): boolean {
    const driverAdapterConstraint: unknown =
      this.#toDriverAdapterConstraint(error);

    if (
      typeof driverAdapterConstraint === 'object' &&
      driverAdapterConstraint !== null
    ) {
      const { fields, index }: { fields?: unknown; index?: unknown } =
        driverAdapterConstraint as { fields?: unknown; index?: unknown };

      if (this.#isStringArray(fields)) {
        return this.#matchesFields(fields, constraint);
      }

      return index === UNIQUE_CONSTRAINTS[constraint].index;
    }

    const target: unknown = error.meta?.['target'];

    if (typeof target === 'string') {
      return (
        target === UNIQUE_CONSTRAINTS[constraint].index ||
        this.#matchesFields([target], constraint)
      );
    }

    return (
      this.#isStringArray(target) && this.#matchesFields(target, constraint)
    );
  }

  #toDriverAdapterConstraint(
    error: Prisma.PrismaClientKnownRequestError,
  ): unknown {
    const driverAdapterError: unknown = error.meta?.['driverAdapterError'];

    if (typeof driverAdapterError !== 'object' || driverAdapterError === null) {
      return undefined;
    }

    const { cause }: { cause?: unknown } = driverAdapterError as {
      cause?: unknown;
    };

    if (typeof cause !== 'object' || cause === null) {
      return undefined;
    }

    const { constraint }: { constraint?: unknown } = cause as {
      constraint?: unknown;
    };

    return constraint;
  }

  #toOAuthIdentity(row: PrismaOAuthIdentity): OAuthIdentity {
    return {
      id: row.id,
      issuer: row.issuer,
      subject: row.subject,
    };
  }

  #toPersistenceError(error: unknown): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        if (this.#matchesUniqueConstraint(error, 'email')) {
          return new UserEmailAlreadyUsedError(error);
        }

        if (this.#matchesUniqueConstraint(error, 'issuerSubject')) {
          return new OAuthIdentityAlreadyUsedError(error);
        }

        if (this.#matchesUniqueConstraint(error, 'userIssuer')) {
          return new OAuthIssuerAlreadyLinkedError(error);
        }
      }

      if (error.code === 'P2003' || error.code === 'P2025') {
        return new UserNotFoundError(error);
      }
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error('User persistence failed', { cause: error });
  }

  #toUser(row: UserRow): UserWithCredentialVersion {
    return {
      credentialVersion: row.credentialVersion,
      email: row.email,
      emailVerified: row.emailVerified,
      id: row.id,
      oauthIdentities: row.oauthIdentities.map(
        (identity: PrismaOAuthIdentity): OAuthIdentity =>
          this.#toOAuthIdentity(identity),
      ),
      passwordSet: row.passwordCredential !== null,
      roles: row.roles.map(
        (role: PrismaUserRole): UserRole => USER_ROLES[role],
      ),
    };
  }
}

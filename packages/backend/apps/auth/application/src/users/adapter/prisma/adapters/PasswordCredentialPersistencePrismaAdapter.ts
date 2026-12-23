import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type PasswordCredential as PrismaPasswordCredential,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { type PasswordCredential } from '../../../application/models/PasswordCredential.js';
import { type PasswordCredentialFindQuery } from '../../../application/models/PasswordCredentialFindQuery.js';
import { type PasswordCredentialPersistenceOutputPort } from '../../../application/ports/PasswordCredentialPersistenceOutputPort.js';
import { PasswordCredentialWhereInputFromFindFiltersBuilder } from '../builders/PasswordCredentialWhereInputFromFindFiltersBuilder.js';
import { UserFromUserRowBuilder } from '../builders/UserFromUserRowBuilder.js';
import { USER_INCLUDE } from '../data/userInclude.js';
import { type UserRow } from '../models/UserRow.js';

type PasswordCredentialRow = PrismaPasswordCredential & { user: UserRow };

@injectable()
export class PasswordCredentialPersistencePrismaAdapter implements PasswordCredentialPersistenceOutputPort {
  readonly #passwordCredentialWhereInputBuilder: PasswordCredentialWhereInputFromFindFiltersBuilder =
    new PasswordCredentialWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;
  readonly #userBuilder: UserFromUserRowBuilder = new UserFromUserRowBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async findMany(
    query: PasswordCredentialFindQuery,
  ): Promise<PasswordCredential[]> {
    const rows: PasswordCredentialRow[] = await this.#prismaClient.$transaction(
      async (
        transaction: Prisma.TransactionClient,
      ): Promise<PasswordCredentialRow[]> =>
        transaction.passwordCredential.findMany({
          include: {
            user: {
              include: USER_INCLUDE,
            },
          },
          where: this.#passwordCredentialWhereInputBuilder.build(query.filters),
        }),
      {
        isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
      },
    );

    return rows.map((row: PasswordCredentialRow): PasswordCredential => ({
      passwordHash: row.passwordHash,
      user: this.#userBuilder.build(row.user),
    }));
  }

  public async findOne(
    query: PasswordCredentialFindQuery,
  ): Promise<PasswordCredential | null> {
    const [credential]: PasswordCredential[] = await this.findMany(query);

    return credential ?? null;
  }
}

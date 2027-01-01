import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type UserEntityRefFindFilters } from '../../../application/models/UserEntityRefFindFilters.js';
import { type UserEntityRefFindQuery } from '../../../application/models/UserEntityRefFindQuery.js';
import { UserEntityRefPersistenceUnavailableError } from '../../../application/models/UserEntityRefPersistenceUnavailableError.js';
import { type UserEntityRefPersistenceOutputPort } from '../../../application/ports/UserEntityRefPersistenceOutputPort.js';
import { UserEntityRefWhereInputFromFindFiltersBuilder } from '../builders/UserEntityRefWhereInputFromFindFiltersBuilder.js';

const LOCK_KEY_PREFIX: string = 'user-entity-ref:';

interface UserEntityRefIdRow {
  id: string;
}

@injectable()
export class UserEntityRefPersistencePrismaAdapter implements UserEntityRefPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #userEntityRefWhereInputBuilder: UserEntityRefWhereInputFromFindFiltersBuilder =
    new UserEntityRefWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async add(ids: readonly string[]): Promise<string[]> {
    const sortedIds: string[] = this.#sortUnique(ids);

    return this.#run(async (): Promise<string[]> =>
      this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<string[]> => {
          await this.#lock(transaction, sortedIds);

          await transaction.$executeRaw`INSERT INTO "UserEntityRef" ("id") SELECT "candidate"."id" FROM unnest(${sortedIds}::uuid[]) AS "candidate"("id") WHERE NOT EXISTS (SELECT 1 FROM "UserEntityRefTombstone" WHERE "UserEntityRefTombstone"."id" = "candidate"."id") ON CONFLICT ("id") DO NOTHING`;

          return this.#findIn(transaction, { ids: sortedIds });
        },
      ),
    );
  }

  public async findMany(query: UserEntityRefFindQuery): Promise<string[]> {
    return this.#run(async (): Promise<string[]> =>
      this.#findIn(this.#prismaClient, query.filters),
    );
  }

  public async findOne(query: UserEntityRefFindQuery): Promise<string | null> {
    const [id]: string[] = await this.findMany(query);

    return id ?? null;
  }

  public async remove(ids: readonly string[]): Promise<void> {
    const sortedIds: string[] = this.#sortUnique(ids);

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await this.#lock(transaction, sortedIds);

          await transaction.$executeRaw`INSERT INTO "UserEntityRefTombstone" ("id") SELECT unnest(${sortedIds}::uuid[]) ON CONFLICT ("id") DO NOTHING`;

          await transaction.userEntityRef.deleteMany({
            where: this.#userEntityRefWhereInputBuilder.build({
              ids: sortedIds,
            }),
          });
        },
      ),
    );
  }

  async #findIn(
    client: Prisma.TransactionClient,
    filters: UserEntityRefFindFilters,
  ): Promise<string[]> {
    const rows: UserEntityRefIdRow[] = await client.userEntityRef.findMany({
      orderBy: {
        id: 'asc',
      },
      select: {
        id: true,
      },
      where: this.#userEntityRefWhereInputBuilder.build(filters),
    });

    return rows.map((row: UserEntityRefIdRow): string => row.id);
  }

  async #lock(
    transaction: Prisma.TransactionClient,
    sortedIds: readonly string[],
  ): Promise<void> {
    for (const id of sortedIds) {
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${LOCK_KEY_PREFIX + id}, 0))`;
    }
  }

  async #run<TResult>(operation: () => Promise<TResult>): Promise<TResult> {
    try {
      return await operation();
    } catch (error: unknown) {
      if (isPrismaUnavailableError(error)) {
        throw new UserEntityRefPersistenceUnavailableError(error);
      }

      throw error;
    }
  }

  #sortUnique(ids: readonly string[]): string[] {
    return [...new Set(ids)].sort();
  }
}

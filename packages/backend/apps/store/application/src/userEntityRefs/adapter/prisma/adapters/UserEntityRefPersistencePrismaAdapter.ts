import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StorePersistenceUnavailableError } from '../../../../stores/application/models/StorePersistenceUnavailableError.js';
import { type UserEntityRefPersistenceOutputPort } from '../../../application/ports/UserEntityRefPersistenceOutputPort.js';

const LOCK_KEY_PREFIX: string = 'user-entity-ref:';

interface UserEntityRefIdRow {
  id: string;
}

@injectable()
export class UserEntityRefPersistencePrismaAdapter implements UserEntityRefPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;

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

          return this.#findIn(transaction, sortedIds);
        },
      ),
    );
  }

  public async find(ids: readonly string[]): Promise<string[]> {
    return this.#run(async (): Promise<string[]> =>
      this.#findIn(this.#prismaClient, this.#sortUnique(ids)),
    );
  }

  public async remove(ids: readonly string[]): Promise<void> {
    const sortedIds: string[] = this.#sortUnique(ids);

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await this.#lock(transaction, sortedIds);

          await transaction.$executeRaw`INSERT INTO "UserEntityRefTombstone" ("id") SELECT unnest(${sortedIds}::uuid[]) ON CONFLICT ("id") DO NOTHING`;

          await transaction.userEntityRef.deleteMany({
            where: {
              id: {
                in: sortedIds,
              },
            },
          });
        },
      ),
    );
  }

  async #findIn(
    client: Prisma.TransactionClient,
    sortedIds: readonly string[],
  ): Promise<string[]> {
    const rows: UserEntityRefIdRow[] = await client.userEntityRef.findMany({
      orderBy: {
        id: 'asc',
      },
      select: {
        id: true,
      },
      where: {
        id: {
          in: [...sortedIds],
        },
      },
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
        throw new StorePersistenceUnavailableError(error);
      }

      throw error;
    }
  }

  #sortUnique(ids: readonly string[]): string[] {
    return [...new Set(ids)].sort();
  }
}

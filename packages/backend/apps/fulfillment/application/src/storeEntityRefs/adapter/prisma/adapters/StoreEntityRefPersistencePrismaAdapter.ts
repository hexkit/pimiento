import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type StoreEntityRefFindFilters } from '../../../application/models/StoreEntityRefFindFilters.js';
import { type StoreEntityRefFindQuery } from '../../../application/models/StoreEntityRefFindQuery.js';
import { StoreEntityRefPersistenceUnavailableError } from '../../../application/models/StoreEntityRefPersistenceUnavailableError.js';
import { type StoreEntityRefPersistenceOutputPort } from '../../../application/ports/StoreEntityRefPersistenceOutputPort.js';
import { StoreEntityRefWhereInputFromFindFiltersBuilder } from '../builders/StoreEntityRefWhereInputFromFindFiltersBuilder.js';

const LOCK_KEY_PREFIX: string = 'store-entity-ref:';

interface StoreEntityRefIdRow {
  id: string;
}

@injectable()
export class StoreEntityRefPersistencePrismaAdapter implements StoreEntityRefPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #storeEntityRefWhereInputBuilder: StoreEntityRefWhereInputFromFindFiltersBuilder =
    new StoreEntityRefWhereInputFromFindFiltersBuilder();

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

          await transaction.$executeRaw`INSERT INTO "StoreEntityRef" ("id") SELECT "candidate"."id" FROM unnest(${sortedIds}::uuid[]) AS "candidate"("id") WHERE NOT EXISTS (SELECT 1 FROM "StoreEntityRefTombstone" WHERE "StoreEntityRefTombstone"."id" = "candidate"."id") ON CONFLICT ("id") DO NOTHING`;

          return this.#findIn(transaction, { ids: sortedIds });
        },
      ),
    );
  }

  public async findMany(query: StoreEntityRefFindQuery): Promise<string[]> {
    return this.#run(async (): Promise<string[]> =>
      this.#findIn(this.#prismaClient, query.filters),
    );
  }

  public async findOne(query: StoreEntityRefFindQuery): Promise<string | null> {
    const [id]: string[] = await this.findMany(query);

    return id ?? null;
  }

  public async remove(ids: readonly string[]): Promise<void> {
    const sortedIds: string[] = this.#sortUnique(ids);

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await this.#lock(transaction, sortedIds);

          await transaction.$executeRaw`INSERT INTO "StoreEntityRefTombstone" ("id") SELECT unnest(${sortedIds}::uuid[]) ON CONFLICT ("id") DO NOTHING`;

          await transaction.storeEntityRef.deleteMany({
            where: this.#storeEntityRefWhereInputBuilder.build({
              ids: sortedIds,
            }),
          });
        },
      ),
    );
  }

  async #findIn(
    client: Prisma.TransactionClient,
    filters: StoreEntityRefFindFilters,
  ): Promise<string[]> {
    const rows: StoreEntityRefIdRow[] = await client.storeEntityRef.findMany({
      orderBy: {
        id: 'asc',
      },
      select: {
        id: true,
      },
      where: this.#storeEntityRefWhereInputBuilder.build(filters),
    });

    return rows.map((row: StoreEntityRefIdRow): string => row.id);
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
        throw new StoreEntityRefPersistenceUnavailableError(error);
      }

      throw error;
    }
  }

  #sortUnique(ids: readonly string[]): string[] {
    return [...new Set(ids)].sort();
  }
}

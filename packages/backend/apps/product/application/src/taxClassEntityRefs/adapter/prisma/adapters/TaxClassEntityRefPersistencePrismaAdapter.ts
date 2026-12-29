import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type TaxClassEntityRefFindFilters } from '../../../application/models/TaxClassEntityRefFindFilters.js';
import { type TaxClassEntityRefFindQuery } from '../../../application/models/TaxClassEntityRefFindQuery.js';
import { TaxClassEntityRefPersistenceUnavailableError } from '../../../application/models/TaxClassEntityRefPersistenceUnavailableError.js';
import { type TaxClassEntityRefPersistenceOutputPort } from '../../../application/ports/TaxClassEntityRefPersistenceOutputPort.js';
import { TaxClassEntityRefWhereInputFromFindFiltersBuilder } from '../builders/TaxClassEntityRefWhereInputFromFindFiltersBuilder.js';

const LOCK_KEY_PREFIX: string = 'tax-class-entity-ref:';

interface TaxClassEntityRefIdRow {
  id: string;
}

@injectable()
export class TaxClassEntityRefPersistencePrismaAdapter implements TaxClassEntityRefPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxClassEntityRefWhereInputBuilder: TaxClassEntityRefWhereInputFromFindFiltersBuilder =
    new TaxClassEntityRefWhereInputFromFindFiltersBuilder();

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

          await transaction.$executeRaw`INSERT INTO "TaxClassEntityRef" ("id") SELECT "candidate"."id" FROM unnest(${sortedIds}::uuid[]) AS "candidate"("id") WHERE NOT EXISTS (SELECT 1 FROM "TaxClassEntityRefTombstone" WHERE "TaxClassEntityRefTombstone"."id" = "candidate"."id") ON CONFLICT ("id") DO NOTHING`;

          return this.#findIn(transaction, { ids: sortedIds });
        },
      ),
    );
  }

  public async findMany(query: TaxClassEntityRefFindQuery): Promise<string[]> {
    return this.#run(async (): Promise<string[]> =>
      this.#findIn(this.#prismaClient, query.filters),
    );
  }

  public async findOne(
    query: TaxClassEntityRefFindQuery,
  ): Promise<string | null> {
    const [id]: string[] = await this.findMany(query);

    return id ?? null;
  }

  public async remove(ids: readonly string[]): Promise<void> {
    const sortedIds: string[] = this.#sortUnique(ids);

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await this.#lock(transaction, sortedIds);

          await transaction.$executeRaw`INSERT INTO "TaxClassEntityRefTombstone" ("id") SELECT unnest(${sortedIds}::uuid[]) ON CONFLICT ("id") DO NOTHING`;

          await transaction.taxClassEntityRef.deleteMany({
            where: this.#taxClassEntityRefWhereInputBuilder.build({
              ids: sortedIds,
            }),
          });
        },
      ),
    );
  }

  async #findIn(
    client: Prisma.TransactionClient,
    filters: TaxClassEntityRefFindFilters,
  ): Promise<string[]> {
    const rows: TaxClassEntityRefIdRow[] =
      await client.taxClassEntityRef.findMany({
        orderBy: {
          id: 'asc',
        },
        select: {
          id: true,
        },
        where: this.#taxClassEntityRefWhereInputBuilder.build(filters),
      });

    return rows.map((row: TaxClassEntityRefIdRow): string => row.id);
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
        throw new TaxClassEntityRefPersistenceUnavailableError(error);
      }

      throw error;
    }
  }

  #sortUnique(ids: readonly string[]): string[] {
    return [...new Set(ids)].sort();
  }
}

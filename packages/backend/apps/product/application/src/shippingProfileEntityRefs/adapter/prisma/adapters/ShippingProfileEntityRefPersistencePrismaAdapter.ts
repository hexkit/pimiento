import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type ShippingProfileEntityRefFindFilters } from '../../../application/models/ShippingProfileEntityRefFindFilters.js';
import { type ShippingProfileEntityRefFindQuery } from '../../../application/models/ShippingProfileEntityRefFindQuery.js';
import { ShippingProfileEntityRefPersistenceUnavailableError } from '../../../application/models/ShippingProfileEntityRefPersistenceUnavailableError.js';
import { type ShippingProfileEntityRefPersistenceOutputPort } from '../../../application/ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { ShippingProfileEntityRefWhereInputFromFindFiltersBuilder } from '../builders/ShippingProfileEntityRefWhereInputFromFindFiltersBuilder.js';

const LOCK_KEY_PREFIX: string = 'shipping-profile-entity-ref:';

interface ShippingProfileEntityRefIdRow {
  id: string;
}

@injectable()
export class ShippingProfileEntityRefPersistencePrismaAdapter implements ShippingProfileEntityRefPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #shippingProfileEntityRefWhereInputBuilder: ShippingProfileEntityRefWhereInputFromFindFiltersBuilder =
    new ShippingProfileEntityRefWhereInputFromFindFiltersBuilder();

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

          await transaction.$executeRaw`INSERT INTO "ShippingProfileEntityRef" ("id") SELECT "candidate"."id" FROM unnest(${sortedIds}::uuid[]) AS "candidate"("id") WHERE NOT EXISTS (SELECT 1 FROM "ShippingProfileEntityRefTombstone" WHERE "ShippingProfileEntityRefTombstone"."id" = "candidate"."id") ON CONFLICT ("id") DO NOTHING`;

          return this.#findIn(transaction, { ids: sortedIds });
        },
      ),
    );
  }

  public async findMany(
    query: ShippingProfileEntityRefFindQuery,
  ): Promise<string[]> {
    return this.#run(async (): Promise<string[]> =>
      this.#findIn(this.#prismaClient, query.filters),
    );
  }

  public async findOne(
    query: ShippingProfileEntityRefFindQuery,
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

          await transaction.$executeRaw`INSERT INTO "ShippingProfileEntityRefTombstone" ("id") SELECT unnest(${sortedIds}::uuid[]) ON CONFLICT ("id") DO NOTHING`;

          await transaction.shippingProfileEntityRef.deleteMany({
            where: this.#shippingProfileEntityRefWhereInputBuilder.build({
              ids: sortedIds,
            }),
          });
        },
      ),
    );
  }

  async #findIn(
    client: Prisma.TransactionClient,
    filters: ShippingProfileEntityRefFindFilters,
  ): Promise<string[]> {
    const rows: ShippingProfileEntityRefIdRow[] =
      await client.shippingProfileEntityRef.findMany({
        orderBy: {
          id: 'asc',
        },
        select: {
          id: true,
        },
        where: this.#shippingProfileEntityRefWhereInputBuilder.build(filters),
      });

    return rows.map((row: ShippingProfileEntityRefIdRow): string => row.id);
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
        throw new ShippingProfileEntityRefPersistenceUnavailableError(error);
      }

      throw error;
    }
  }

  #sortUnique(ids: readonly string[]): string[] {
    return [...new Set(ids)].sort();
  }
}

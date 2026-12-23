import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../stores/application/models/StoreNotFoundError.js';
import { StorePersistenceUnavailableError } from '../../../../stores/application/models/StorePersistenceUnavailableError.js';
import { type StoreManagerFindQuery } from '../../../application/models/StoreManagerFindQuery.js';
import { UserNotFoundError } from '../../../application/models/UserNotFoundError.js';
import { type StoreManagerPersistenceOutputPort } from '../../../application/ports/StoreManagerPersistenceOutputPort.js';
import { type StoreManager } from '../../../domain/models/StoreManager.js';
import { StoreManagerWhereInputFromFindFiltersBuilder } from '../builders/StoreManagerWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const STORE_FOREIGN_KEY: string = 'StoreManager_store_id_fkey';
const USER_FOREIGN_KEY: string = 'StoreManager_user_id_fkey';

interface StoreManagerRow {
  store_id: string;
  user_id: string;
}

function readObjectProperty(value: unknown, name: string): unknown {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)[name]
    : undefined;
}

function readForeignKeyIndex(
  error: Prisma.PrismaClientKnownRequestError,
): unknown {
  return readObjectProperty(
    readObjectProperty(
      readObjectProperty(error.meta?.['driverAdapterError'], 'cause'),
      'constraint',
    ),
    'index',
  );
}

@injectable()
export class StoreManagerPersistencePrismaAdapter implements StoreManagerPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #storeManagerWhereInputBuilder: StoreManagerWhereInputFromFindFiltersBuilder =
    new StoreManagerWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async add(storeManager: StoreManager): Promise<void> {
    try {
      await this.#prismaClient.storeManager.createMany({
        data: [
          {
            store_id: storeManager.storeId,
            user_id: storeManager.userId,
          },
        ],
        skipDuplicates: true,
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: StoreManagerFindQuery): Promise<StoreManager[]> {
    let rows: StoreManagerRow[];

    try {
      rows = await this.#prismaClient.storeManager.findMany({
        orderBy: [{ created_at: 'asc' }, { user_id: 'asc' }],
        select: {
          store_id: true,
          user_id: true,
        },
        where: this.#storeManagerWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return rows.map((row: StoreManagerRow): StoreManager => ({
      storeId: row.store_id,
      userId: row.user_id,
    }));
  }

  public async findOne(
    query: StoreManagerFindQuery,
  ): Promise<StoreManager | null> {
    const [storeManager]: StoreManager[] = await this.findMany(query);

    return storeManager ?? null;
  }

  public async remove(storeManager: StoreManager): Promise<void> {
    try {
      await this.#prismaClient.storeManager.deleteMany({
        where: {
          store_id: storeManager.storeId,
          user_id: storeManager.userId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new StorePersistenceUnavailableError(error);
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    ) {
      switch (readForeignKeyIndex(error)) {
        case STORE_FOREIGN_KEY:
          return new StoreNotFoundError(error);
        case USER_FOREIGN_KEY:
          return new UserNotFoundError(error);
      }
    }

    return error;
  }
}

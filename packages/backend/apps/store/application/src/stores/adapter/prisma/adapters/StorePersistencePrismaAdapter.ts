import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  Prisma,
  type PrismaClient,
  type Store as PrismaStore,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNameAlreadyUsedError } from '../../../application/models/StoreNameAlreadyUsedError.js';
import { StoreNotFoundError } from '../../../application/models/StoreNotFoundError.js';
import { StorePersistenceUnavailableError } from '../../../application/models/StorePersistenceUnavailableError.js';
import { type StoreSearchCriteria } from '../../../application/models/StoreSearchCriteria.js';
import { type StorePersistenceOutputPort } from '../../../application/ports/StorePersistenceOutputPort.js';
import { type Store } from '../../../domain/models/Store.js';
import { escapeLikePattern } from '../calculations/escapeLikePattern.js';

const NOT_FOUND_ERROR_CODE: string = 'P2025';
const UNIQUE_CONSTRAINT_ERROR_CODE: string = 'P2002';

interface PersistenceErrorMapping {
  notFound: boolean;
  uniqueName: boolean;
}

@injectable()
export class StorePersistencePrismaAdapter implements StorePersistenceOutputPort {
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async create(store: Store): Promise<void> {
    try {
      await this.#prismaClient.store.create({
        data: {
          id: store.id,
          name: store.name,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        notFound: false,
        uniqueName: true,
      });
    }
  }

  public async delete(id: string): Promise<void> {
    try {
      await this.#prismaClient.store.delete({
        where: {
          id,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        notFound: true,
        uniqueName: false,
      });
    }
  }

  public async findByIds(ids: readonly string[]): Promise<Store[]> {
    let rows: PrismaStore[];

    try {
      rows = await this.#prismaClient.store.findMany({
        where: {
          id: {
            in: [...ids],
          },
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        notFound: false,
        uniqueName: false,
      });
    }

    return rows.map((row: PrismaStore): Store => this.#toStore(row));
  }

  public async search(criteria: StoreSearchCriteria): Promise<Store[]> {
    let rows: PrismaStore[];

    try {
      rows = await this.#prismaClient.store.findMany({
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: criteria.offset,
        take: criteria.limit,
        where: this.#buildSearchFilter(criteria),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        notFound: false,
        uniqueName: false,
      });
    }

    return rows.map((row: PrismaStore): Store => this.#toStore(row));
  }

  public async update(store: Store): Promise<void> {
    try {
      await this.#prismaClient.store.update({
        data: {
          name: store.name,
        },
        where: {
          id: store.id,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error, {
        notFound: true,
        uniqueName: true,
      });
    }
  }

  #buildSearchFilter(criteria: StoreSearchCriteria): Prisma.StoreWhereInput {
    return criteria.nameLike === undefined
      ? {}
      : {
          name: {
            contains: escapeLikePattern(criteria.nameLike),
            mode: 'insensitive',
          },
        };
  }

  #toPersistenceError(
    error: unknown,
    mapping: PersistenceErrorMapping,
  ): unknown {
    if (isPrismaUnavailableError(error)) {
      return new StorePersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (mapping.uniqueName && error.code === UNIQUE_CONSTRAINT_ERROR_CODE) {
        return new StoreNameAlreadyUsedError(error);
      }

      if (mapping.notFound && error.code === NOT_FOUND_ERROR_CODE) {
        return new StoreNotFoundError(error);
      }
    }

    return error;
  }

  #toStore(row: PrismaStore): Store {
    return {
      id: row.id,
      name: row.name,
    };
  }
}

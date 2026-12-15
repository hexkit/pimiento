import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import {
  Prisma,
  type PrismaClient,
  type Store as PrismaStore,
} from '../../../../generated/prisma/client.js';
import { prismaClientServiceIdentifier } from '../../../../prisma/adapter/inversify/models/prismaClientServiceIdentifier.js';
import { StoreNameAlreadyUsedError } from '../../../application/models/StoreNameAlreadyUsedError.js';
import { StoreNotFoundError } from '../../../application/models/StoreNotFoundError.js';
import { StorePersistenceUnavailableError } from '../../../application/models/StorePersistenceUnavailableError.js';
import { type StorePersistenceOutputPort } from '../../../application/ports/StorePersistenceOutputPort.js';
import { type Store } from '../../../domain/models/Store.js';

const NOT_FOUND_ERROR_CODE: string = 'P2025';
const UNAVAILABLE_ERROR_CODES: ReadonlySet<string> = new Set([
  'P1001',
  'P1002',
  'P1008',
  'P1017',
  'P2024',
]);
const UNIQUE_CONSTRAINT_ERROR_CODE: string = 'P2002';

interface PersistenceErrorMapping {
  notFound: boolean;
  uniqueName: boolean;
}

@injectable()
export class StorePersistencePrismaAdapter implements StorePersistenceOutputPort {
  constructor(
    @inject(prismaClientServiceIdentifier)
    private readonly prismaClient: PrismaClient,
  ) {}

  public async create(store: Store): Promise<void> {
    try {
      await this.prismaClient.store.create({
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
      await this.prismaClient.store.delete({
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
      rows = await this.prismaClient.store.findMany({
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

  public async update(store: Store): Promise<void> {
    try {
      await this.prismaClient.store.update({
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

  #isUnavailable(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientInitializationError ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        UNAVAILABLE_ERROR_CODES.has(error.code))
    );
  }

  #toPersistenceError(
    error: unknown,
    mapping: PersistenceErrorMapping,
  ): unknown {
    if (this.#isUnavailable(error)) {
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

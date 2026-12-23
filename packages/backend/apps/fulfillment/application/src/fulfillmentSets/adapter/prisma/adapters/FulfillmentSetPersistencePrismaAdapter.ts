import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type FulfillmentSet as PrismaFulfillmentSet,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { escapeLikePattern } from '../../../../prisma/adapter/calculations/escapeLikePattern.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateFulfillmentSetCommand } from '../../../application/models/CreateFulfillmentSetCommand.js';
import { type CreateManyFulfillmentSetCommand } from '../../../application/models/CreateManyFulfillmentSetCommand.js';
import { type DeleteManyFulfillmentSetCommand } from '../../../application/models/DeleteManyFulfillmentSetCommand.js';
import { type FulfillmentSetFindQuery } from '../../../application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetPersistenceUnavailableError } from '../../../application/models/FulfillmentSetPersistenceUnavailableError.js';
import { type FulfillmentSetSearchCriteria } from '../../../application/models/FulfillmentSetSearchCriteria.js';
import { type FulfillmentSetPersistenceOutputPort } from '../../../application/ports/FulfillmentSetPersistenceOutputPort.js';
import { type FulfillmentSet } from '../../../domain/models/FulfillmentSet.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';

@injectable()
export class FulfillmentSetPersistencePrismaAdapter implements FulfillmentSetPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyFulfillmentSetCommand,
  ): Promise<void> {
    if (command.fulfillmentSets.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.fulfillmentSet.createMany({
        data: command.fulfillmentSets.map(
          (
            fulfillmentSet: CreateFulfillmentSetCommand,
          ): Prisma.FulfillmentSetCreateManyInput => ({
            id: fulfillmentSet.id,
            name: fulfillmentSet.name,
            store_id: fulfillmentSet.storeId,
          }),
        ),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyFulfillmentSetCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.fulfillmentSet.deleteMany({
        where: {
          id: {
            in: [...command.ids],
          },
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(
    query: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet[]> {
    let fulfillmentSets: PrismaFulfillmentSet[];

    try {
      fulfillmentSets = await this.#prismaClient.fulfillmentSet.findMany({
        where: this.#toFulfillmentSetWhereInput(query),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return fulfillmentSets.map(
      (fulfillmentSet: PrismaFulfillmentSet): FulfillmentSet =>
        this.#toFulfillmentSet(fulfillmentSet),
    );
  }

  public async search(
    criteria: FulfillmentSetSearchCriteria,
  ): Promise<FulfillmentSet[]> {
    let fulfillmentSets: PrismaFulfillmentSet[];

    try {
      fulfillmentSets = await this.#prismaClient.fulfillmentSet.findMany({
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: criteria.offset,
        take: criteria.limit,
        where: {
          ...this.#buildNameWhere(criteria.nameLike),
          ...(criteria.ids === undefined
            ? {}
            : { id: { in: [...criteria.ids] } }),
          store_id: criteria.storeId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return fulfillmentSets.map(
      (fulfillmentSet: PrismaFulfillmentSet): FulfillmentSet =>
        this.#toFulfillmentSet(fulfillmentSet),
    );
  }

  #buildNameWhere(
    nameLike: string | undefined,
  ): Prisma.FulfillmentSetWhereInput {
    return nameLike === undefined
      ? {}
      : {
          name: {
            contains: escapeLikePattern(nameLike),
            mode: 'insensitive',
          },
        };
  }

  #toFulfillmentSet(fulfillmentSet: PrismaFulfillmentSet): FulfillmentSet {
    return {
      createdAt: fulfillmentSet.created_at,
      id: fulfillmentSet.id,
      name: fulfillmentSet.name,
      storeId: fulfillmentSet.store_id,
      updatedAt: fulfillmentSet.updated_at,
    };
  }

  #toFulfillmentSetWhereInput(
    query: FulfillmentSetFindQuery,
  ): Prisma.FulfillmentSetWhereInput {
    const where: Prisma.FulfillmentSetWhereInput = {};

    if (query.ids !== undefined) {
      where.id = {
        in: [...query.ids],
      };
    }

    if (query.storeIds !== undefined) {
      where.store_id = {
        in: [...query.storeIds],
      };
    }

    return where;
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new FulfillmentSetPersistenceUnavailableError(error);
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    ) {
      return new StoreNotFoundError(error);
    }

    return error;
  }
}

import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type ShippingProfile as PrismaShippingProfile,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyShippingProfileCommand } from '../../../application/models/CreateManyShippingProfileCommand.js';
import { type CreateShippingProfileCommand } from '../../../application/models/CreateShippingProfileCommand.js';
import { type DeleteManyShippingProfileCommand } from '../../../application/models/DeleteManyShippingProfileCommand.js';
import { type ShippingProfileFindQuery } from '../../../application/models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../../../application/models/ShippingProfileNotFoundError.js';
import { ShippingProfilePersistenceUnavailableError } from '../../../application/models/ShippingProfilePersistenceUnavailableError.js';
import { type UpdateShippingProfileCommand } from '../../../application/models/UpdateShippingProfileCommand.js';
import { type ShippingProfilePersistenceOutputPort } from '../../../application/ports/ShippingProfilePersistenceOutputPort.js';
import { type ShippingProfile } from '../../../domain/models/ShippingProfile.js';
import { ShippingProfileWhereInputFromFindFiltersBuilder } from '../builders/ShippingProfileWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';

@injectable()
export class ShippingProfilePersistencePrismaAdapter implements ShippingProfilePersistenceOutputPort {
  readonly #shippingProfileWhereInputBuilder: ShippingProfileWhereInputFromFindFiltersBuilder =
    new ShippingProfileWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyShippingProfileCommand,
  ): Promise<void> {
    if (command.shippingProfiles.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.shippingProfile.createMany({
        data: command.shippingProfiles.map(
          (
            shippingProfile: CreateShippingProfileCommand,
          ): Prisma.ShippingProfileCreateManyInput => ({
            id: shippingProfile.id,
            name: shippingProfile.name,
            store_id: shippingProfile.storeId,
          }),
        ),
      });
    } catch (error: unknown) {
      if (this.#isForeignKeyError(error)) {
        throw new StoreNotFoundError(error);
      }

      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyShippingProfileCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.shippingProfile.deleteMany({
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
    query: ShippingProfileFindQuery,
  ): Promise<ShippingProfile[]> {
    let shippingProfiles: PrismaShippingProfile[];

    try {
      shippingProfiles = await this.#prismaClient.shippingProfile.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#shippingProfileWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return shippingProfiles.map(
      (shippingProfile: PrismaShippingProfile): ShippingProfile =>
        this.#toShippingProfile(shippingProfile),
    );
  }

  public async findOne(
    query: ShippingProfileFindQuery,
  ): Promise<ShippingProfile | null> {
    const [shippingProfile]: ShippingProfile[] = await this.findMany(query);

    return shippingProfile ?? null;
  }

  public async update(command: UpdateShippingProfileCommand): Promise<void> {
    try {
      await this.#prismaClient.shippingProfile.update({
        data: {
          name: command.name,
        },
        where: {
          id: command.id,
          store_id: command.storeId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #isForeignKeyError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    );
  }

  #toShippingProfile(shippingProfile: PrismaShippingProfile): ShippingProfile {
    return {
      createdAt: shippingProfile.created_at,
      id: shippingProfile.id,
      name: shippingProfile.name,
      storeId: shippingProfile.store_id,
      updatedAt: shippingProfile.updated_at,
    };
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ShippingProfilePersistenceUnavailableError(error);
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === NOT_FOUND_ERROR_CODE
    ) {
      return new ShippingProfileNotFoundError(error);
    }

    return error;
  }
}

import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
  type TaxClass as PrismaTaxClass,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { buildPersistenceError } from '../../../../prisma/adapter/calculations/buildPersistenceError.js';
import { omitUndefined } from '../../../../prisma/adapter/calculations/omitUndefined.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyTaxClassCommand } from '../../../application/models/CreateManyTaxClassCommand.js';
import { type CreateTaxClassCommand } from '../../../application/models/CreateTaxClassCommand.js';
import { type DeleteManyTaxClassCommand } from '../../../application/models/DeleteManyTaxClassCommand.js';
import { type TaxClassFindQuery } from '../../../application/models/TaxClassFindQuery.js';
import { TaxClassInUseError } from '../../../application/models/TaxClassInUseError.js';
import { TaxClassNameAlreadyUsedError } from '../../../application/models/TaxClassNameAlreadyUsedError.js';
import { TaxClassNotFoundError } from '../../../application/models/TaxClassNotFoundError.js';
import { type UpdateTaxClassCommand } from '../../../application/models/UpdateTaxClassCommand.js';
import { type TaxClassPersistenceOutputPort } from '../../../application/ports/TaxClassPersistenceOutputPort.js';
import { type TaxClass } from '../../../domain/models/TaxClass.js';
import { TaxClassWhereInputFromFindFiltersBuilder } from '../builders/TaxClassWhereInputFromFindFiltersBuilder.js';
import { buildTaxClass } from '../calculations/buildTaxClass.js';

@injectable()
export class TaxClassPersistencePrismaAdapter implements TaxClassPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxClassWhereInputBuilder: TaxClassWhereInputFromFindFiltersBuilder =
    new TaxClassWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyTaxClassCommand): Promise<void> {
    try {
      await this.#prismaClient.taxClass.createMany({
        data: command.taxClasses.map(
          (
            taxClass: CreateTaxClassCommand,
          ): Prisma.TaxClassCreateManyInput => ({
            id: taxClass.id,
            name: taxClass.name,
            store_id: command.storeId,
          }),
        ),
      });
    } catch (error: unknown) {
      throw buildPersistenceError(error, {
        foreignKey: StoreNotFoundError,
        unique: TaxClassNameAlreadyUsedError,
      });
    }
  }

  public async deleteMany(command: DeleteManyTaxClassCommand): Promise<void> {
    try {
      await this.#prismaClient.taxClass.deleteMany({
        where: this.#taxClassWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw buildPersistenceError(error, { foreignKey: TaxClassInUseError });
    }
  }

  public async findMany(query: TaxClassFindQuery): Promise<TaxClass[]> {
    try {
      const taxClasses: PrismaTaxClass[] =
        await this.#prismaClient.taxClass.findMany({
          ...buildPageArgs(query.pagination),
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
          where: this.#taxClassWhereInputBuilder.build(query.filters),
        });

      return taxClasses.map(buildTaxClass);
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findOne(query: TaxClassFindQuery): Promise<TaxClass | null> {
    const [taxClass]: TaxClass[] = await this.findMany(query);

    return taxClass ?? null;
  }

  public async update(command: UpdateTaxClassCommand): Promise<void> {
    try {
      await this.#prismaClient.taxClass.update({
        data: omitUndefined({ name: command.name }),
        where: { id: command.id, store_id: command.storeId },
      });
    } catch (error: unknown) {
      throw buildPersistenceError(error, {
        notFound: TaxClassNotFoundError,
        unique: TaxClassNameAlreadyUsedError,
      });
    }
  }
}

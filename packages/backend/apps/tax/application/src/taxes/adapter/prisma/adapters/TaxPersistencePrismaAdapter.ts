import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { buildPersistenceError } from '../../../../prisma/adapter/calculations/buildPersistenceError.js';
import { omitUndefined } from '../../../../prisma/adapter/calculations/omitUndefined.js';
import { type PersistenceErrorClasses } from '../../../../prisma/adapter/models/PersistenceErrorClasses.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxZoneNotFoundError } from '../../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { type CreateManyTaxCommand } from '../../../application/models/CreateManyTaxCommand.js';
import { type CreateTaxCommand } from '../../../application/models/CreateTaxCommand.js';
import { type DeleteManyTaxCommand } from '../../../application/models/DeleteManyTaxCommand.js';
import { type TaxFindQuery } from '../../../application/models/TaxFindQuery.js';
import { TaxInUseError } from '../../../application/models/TaxInUseError.js';
import { TaxNotFoundError } from '../../../application/models/TaxNotFoundError.js';
import { type UpdateTaxCommand } from '../../../application/models/UpdateTaxCommand.js';
import { type TaxPersistenceOutputPort } from '../../../application/ports/TaxPersistenceOutputPort.js';
import { sortTaxesByRelation } from '../../../domain/calculations/sortTaxesByRelation.js';
import { type RelatedTax } from '../../../domain/models/RelatedTax.js';
import { type Tax } from '../../../domain/models/Tax.js';
import { type TaxRelation } from '../../../domain/models/TaxRelation.js';
import { TaxWhereInputFromFindFiltersBuilder } from '../builders/TaxWhereInputFromFindFiltersBuilder.js';
import { buildTax } from '../calculations/buildTax.js';
import { buildTaxRelationCreateInputs } from '../calculations/buildTaxRelationCreateInputs.js';
import { buildTaxRelationTaxZoneCreateInputs } from '../calculations/buildTaxRelationTaxZoneCreateInputs.js';
import { type PrismaTaxWithRelations } from '../models/PrismaTaxWithRelations.js';

const STORE_LOCK_PREFIX: string = 'tax.relations:';

const FOREIGN_KEY_ERROR_CLASSES: PersistenceErrorClasses = {
  foreignKeyByConstraint: {
    Tax_store_id_fkey: StoreNotFoundError,
    Tax_tax_zone_id_store_id_fkey: TaxZoneNotFoundError,
    TaxRelation_related_tax_id_store_id_fkey: TaxNotFoundError,
    TaxRelationTaxZone_tax_zone_id_store_id_fkey: TaxZoneNotFoundError,
  },
};

@injectable()
export class TaxPersistencePrismaAdapter implements TaxPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxWhereInputBuilder: TaxWhereInputFromFindFiltersBuilder =
    new TaxWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyTaxCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction([
        this.#prismaClient.tax.createMany({
          data: command.taxes.map(
            (tax: CreateTaxCommand): Prisma.TaxCreateManyInput => ({
              effect: tax.effect,
              id: tax.id,
              is_never_included: tax.isNeverIncluded,
              name: tax.name,
              place: tax.place,
              rounding_level: tax.rounding.level,
              rounding_mode: tax.rounding.mode,
              scope: tax.scope,
              store_id: command.storeId,
              tax_zone_id: tax.taxZoneId,
            }),
          ),
        }),
        this.#prismaClient.taxRelation.createMany({
          data: command.taxes.flatMap(
            (tax: CreateTaxCommand): Prisma.TaxRelationCreateManyInput[] =>
              buildTaxRelationCreateInputs(
                command.storeId,
                tax.id,
                tax.relations,
              ),
          ),
        }),
        this.#prismaClient.taxRelationTaxZone.createMany({
          data: command.taxes.flatMap(
            (
              tax: CreateTaxCommand,
            ): Prisma.TaxRelationTaxZoneCreateManyInput[] =>
              buildTaxRelationTaxZoneCreateInputs(
                command.storeId,
                tax.id,
                tax.relations,
              ),
          ),
        }),
      ]);
    } catch (error: unknown) {
      throw buildPersistenceError(error, FOREIGN_KEY_ERROR_CLASSES);
    }
  }

  public async deleteMany(command: DeleteManyTaxCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction([
        this.#prismaClient.taxRelation.deleteMany({
          where: {
            store_id: command.storeId,
            tax_id: { in: [...command.ids] },
          },
        }),
        this.#prismaClient.tax.deleteMany({
          where: this.#taxWhereInputBuilder.build({
            ids: command.ids,
            storeIds: [command.storeId],
          }),
        }),
      ]);
    } catch (error: unknown) {
      throw buildPersistenceError(error, { foreignKey: TaxInUseError });
    }
  }

  public async findMany(query: TaxFindQuery): Promise<Tax[]> {
    try {
      const taxes: PrismaTaxWithRelations[] =
        await this.#prismaClient.tax.findMany({
          ...buildPageArgs(query.pagination),
          include: { relations: { orderBy: { position: 'asc' } } },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
          where: this.#taxWhereInputBuilder.build(query.filters),
        });

      return taxes.map(buildTax);
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findOne(query: TaxFindQuery): Promise<Tax | null> {
    const [tax]: Tax[] = await this.findMany(query);

    return tax ?? null;
  }

  public async update(command: UpdateTaxCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          if (command.relations !== undefined) {
            await this.#lockRelations(transaction, command.storeId);
          }

          await transaction.tax.update({
            data: omitUndefined({
              effect: command.effect,
              is_never_included: command.isNeverIncluded,
              name: command.name,
              place: command.place,
              rounding_level: command.rounding?.level,
              rounding_mode: command.rounding?.mode,
              tax_zone_id: command.taxZoneId,
            }),
            where: { id: command.id, store_id: command.storeId },
          });

          if (command.relations !== undefined) {
            await this.#replaceRelations(
              transaction,
              command,
              command.relations,
            );
            await this.#assertNoCycle(transaction, command.storeId);
          }
        },
      );
    } catch (error: unknown) {
      throw buildPersistenceError(error, {
        ...FOREIGN_KEY_ERROR_CLASSES,
        notFound: TaxNotFoundError,
      });
    }
  }

  async #assertNoCycle(
    transaction: Prisma.TransactionClient,
    storeId: string,
  ): Promise<void> {
    const taxes: { id: string; relations: { related_tax_id: string }[] }[] =
      await transaction.tax.findMany({
        select: { id: true, relations: { select: { related_tax_id: true } } },
        where: { store_id: storeId },
      });

    sortTaxesByRelation(
      taxes.map(
        (tax: {
          id: string;
          relations: { related_tax_id: string }[];
        }): RelatedTax => ({
          id: tax.id,
          relations: tax.relations.map(
            (relation: {
              related_tax_id: string;
            }): Pick<TaxRelation, 'relatedTaxId'> => ({
              relatedTaxId: relation.related_tax_id,
            }),
          ),
        }),
      ),
    );
  }

  async #lockRelations(
    transaction: Prisma.TransactionClient,
    storeId: string,
  ): Promise<void> {
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${STORE_LOCK_PREFIX + storeId}, 0))`;
  }

  async #replaceRelations(
    transaction: Prisma.TransactionClient,
    command: UpdateTaxCommand,
    relations: readonly TaxRelation[],
  ): Promise<void> {
    await transaction.taxRelation.deleteMany({
      where: { tax_id: command.id },
    });
    await transaction.taxRelationTaxZone.deleteMany({
      where: { tax_id: command.id },
    });
    await transaction.taxRelation.createMany({
      data: buildTaxRelationCreateInputs(
        command.storeId,
        command.id,
        relations,
      ),
    });
    await transaction.taxRelationTaxZone.createMany({
      data: buildTaxRelationTaxZoneCreateInputs(
        command.storeId,
        command.id,
        relations,
      ),
    });
  }
}

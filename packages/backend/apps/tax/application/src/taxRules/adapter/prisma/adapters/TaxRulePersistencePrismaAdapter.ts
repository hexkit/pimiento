import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildJsonValue } from '../../../../prisma/adapter/calculations/buildJsonValue.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { buildPersistenceError } from '../../../../prisma/adapter/calculations/buildPersistenceError.js';
import { omitUndefined } from '../../../../prisma/adapter/calculations/omitUndefined.js';
import { type PersistenceErrorClasses } from '../../../../prisma/adapter/models/PersistenceErrorClasses.js';
import { TaxClassNotFoundError } from '../../../../taxClasses/application/models/TaxClassNotFoundError.js';
import { collectTaxZoneIds } from '../../../../taxConditions/domain/calculations/collectTaxZoneIds.js';
import { TaxNotFoundError } from '../../../../taxes/application/models/TaxNotFoundError.js';
import { TaxRequirementNotFoundError } from '../../../../taxRequirements/application/models/TaxRequirementNotFoundError.js';
import { TaxZoneNotFoundError } from '../../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { type CreateManyTaxRuleCommand } from '../../../application/models/CreateManyTaxRuleCommand.js';
import { type CreateTaxRuleCommand } from '../../../application/models/CreateTaxRuleCommand.js';
import { type DeleteManyTaxRuleCommand } from '../../../application/models/DeleteManyTaxRuleCommand.js';
import { type TaxRuleFindQuery } from '../../../application/models/TaxRuleFindQuery.js';
import { TaxRuleNotFoundError } from '../../../application/models/TaxRuleNotFoundError.js';
import { TaxRuleRankAlreadyUsedError } from '../../../application/models/TaxRuleRankAlreadyUsedError.js';
import { type UpdateTaxRuleCommand } from '../../../application/models/UpdateTaxRuleCommand.js';
import { type TaxRulePersistenceOutputPort } from '../../../application/ports/TaxRulePersistenceOutputPort.js';
import { type TaxRule } from '../../../domain/models/TaxRule.js';
import { type TaxRuleMatch } from '../../../domain/models/TaxRuleMatch.js';
import { TaxRuleWhereInputFromFindFiltersBuilder } from '../builders/TaxRuleWhereInputFromFindFiltersBuilder.js';
import { buildTaxRule } from '../calculations/buildTaxRule.js';
import { taxRuleIncludes } from '../data/taxRuleIncludes.js';
import { type PrismaTaxRuleWithReferences } from '../models/PrismaTaxRuleWithReferences.js';

interface TaxRuleReferences {
  id: string;
  match: TaxRuleMatch;
}

const FOREIGN_KEY_ERROR_CLASSES: PersistenceErrorClasses = {
  foreignKeyByConstraint: {
    TaxRule_store_id_fkey: TaxNotFoundError,
    TaxRule_tax_id_store_id_fkey: TaxNotFoundError,
    TaxRuleTaxClass_tax_class_id_store_id_fkey: TaxClassNotFoundError,
    TaxRuleTaxRequirement_tax_requirement_id_store_id_fkey:
      TaxRequirementNotFoundError,
    TaxRuleTaxZone_tax_zone_id_store_id_fkey: TaxZoneNotFoundError,
  },
  unique: TaxRuleRankAlreadyUsedError,
};

@injectable()
export class TaxRulePersistencePrismaAdapter implements TaxRulePersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxRuleWhereInputBuilder: TaxRuleWhereInputFromFindFiltersBuilder =
    new TaxRuleWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyTaxRuleCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await transaction.taxRule.createMany({
            data: command.taxRules.map(
              (
                taxRule: CreateTaxRuleCommand,
              ): Prisma.TaxRuleCreateManyInput => ({
                conditions: buildJsonValue(taxRule.match.conditions),
                id: taxRule.id,
                name: taxRule.name,
                rank: taxRule.rank,
                store_id: command.storeId,
                tax_id: taxRule.taxId,
                treatment: buildJsonValue(taxRule.treatment),
                valid_from: taxRule.validity.from,
                valid_to: taxRule.validity.to,
              }),
            ),
          });
          await this.#createReferences(
            transaction,
            command.storeId,
            command.taxRules,
          );
        },
      );
    } catch (error: unknown) {
      throw buildPersistenceError(error, FOREIGN_KEY_ERROR_CLASSES);
    }
  }

  public async deleteMany(command: DeleteManyTaxRuleCommand): Promise<void> {
    try {
      await this.#prismaClient.taxRule.deleteMany({
        where: this.#taxRuleWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
          taxIds: command.taxId === undefined ? undefined : [command.taxId],
        }),
      });
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findMany(query: TaxRuleFindQuery): Promise<TaxRule[]> {
    try {
      const taxRules: PrismaTaxRuleWithReferences[] =
        await this.#prismaClient.taxRule.findMany({
          ...buildPageArgs(query.pagination),
          include: taxRuleIncludes,
          orderBy: [{ tax_id: 'asc' }, { rank: 'asc' }],
          where: this.#taxRuleWhereInputBuilder.build(query.filters),
        });

      return taxRules.map(buildTaxRule);
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findOne(query: TaxRuleFindQuery): Promise<TaxRule | null> {
    const [taxRule]: TaxRule[] = await this.findMany(query);

    return taxRule ?? null;
  }

  public async update(command: UpdateTaxRuleCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await transaction.taxRule.update({
            data: omitUndefined({
              conditions:
                command.match && buildJsonValue(command.match.conditions),
              name: command.name,
              rank: command.rank,
              treatment: command.treatment && buildJsonValue(command.treatment),
              valid_from: command.validity?.from,
              valid_to: command.validity?.to,
            }),
            where: {
              ...(command.taxId === undefined ? {} : { tax_id: command.taxId }),
              id: command.id,
              store_id: command.storeId,
            },
          });

          if (command.match !== undefined) {
            await this.#replaceReferences(transaction, command.storeId, {
              id: command.id,
              match: command.match,
            });
          }
        },
      );
    } catch (error: unknown) {
      throw buildPersistenceError(error, {
        ...FOREIGN_KEY_ERROR_CLASSES,
        notFound: TaxRuleNotFoundError,
      });
    }
  }

  async #createReferences(
    transaction: Prisma.TransactionClient,
    storeId: string,
    taxRules: readonly TaxRuleReferences[],
  ): Promise<void> {
    await transaction.taxRuleTaxClass.createMany({
      data: taxRules.flatMap(
        (taxRule: TaxRuleReferences): Prisma.TaxRuleTaxClassCreateManyInput[] =>
          taxRule.match.taxClassIds.map(
            (
              taxClassId: string,
              position: number,
            ): Prisma.TaxRuleTaxClassCreateManyInput => ({
              position,
              store_id: storeId,
              tax_class_id: taxClassId,
              tax_rule_id: taxRule.id,
            }),
          ),
      ),
    });
    await transaction.taxRuleTaxRequirement.createMany({
      data: taxRules.flatMap(
        (
          taxRule: TaxRuleReferences,
        ): Prisma.TaxRuleTaxRequirementCreateManyInput[] =>
          taxRule.match.taxRequirementIds.map(
            (
              taxRequirementId: string,
              position: number,
            ): Prisma.TaxRuleTaxRequirementCreateManyInput => ({
              position,
              store_id: storeId,
              tax_requirement_id: taxRequirementId,
              tax_rule_id: taxRule.id,
            }),
          ),
      ),
    });
    await transaction.taxRuleTaxZone.createMany({
      data: taxRules.flatMap(
        (taxRule: TaxRuleReferences): Prisma.TaxRuleTaxZoneCreateManyInput[] =>
          collectTaxZoneIds(taxRule.match.conditions).map(
            (taxZoneId: string): Prisma.TaxRuleTaxZoneCreateManyInput => ({
              store_id: storeId,
              tax_rule_id: taxRule.id,
              tax_zone_id: taxZoneId,
            }),
          ),
      ),
    });
  }

  async #replaceReferences(
    transaction: Prisma.TransactionClient,
    storeId: string,
    taxRule: TaxRuleReferences,
  ): Promise<void> {
    await transaction.taxRuleTaxClass.deleteMany({
      where: { tax_rule_id: taxRule.id },
    });
    await transaction.taxRuleTaxRequirement.deleteMany({
      where: { tax_rule_id: taxRule.id },
    });
    await transaction.taxRuleTaxZone.deleteMany({
      where: { tax_rule_id: taxRule.id },
    });
    await this.#createReferences(transaction, storeId, [taxRule]);
  }
}

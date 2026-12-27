import 'reflect-metadata';
import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type StoreEntityRef as PrismaStoreEntityRef,
  type TaxClass as PrismaTaxClass,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPersistenceError } from '../../../../prisma/adapter/calculations/buildPersistenceError.js';
import { buildTax } from '../../../../taxes/adapter/prisma/calculations/buildTax.js';
import { type PrismaTaxWithRelations } from '../../../../taxes/adapter/prisma/models/PrismaTaxWithRelations.js';
import { buildTaxRequirement } from '../../../../taxRequirements/adapter/prisma/calculations/buildTaxRequirement.js';
import { type PrismaTaxRequirementWithSteps } from '../../../../taxRequirements/adapter/prisma/models/PrismaTaxRequirementWithSteps.js';
import { buildTaxRule } from '../../../../taxRules/adapter/prisma/calculations/buildTaxRule.js';
import { taxRuleIncludes } from '../../../../taxRules/adapter/prisma/data/taxRuleIncludes.js';
import { type PrismaTaxRuleWithReferences } from '../../../../taxRules/adapter/prisma/models/PrismaTaxRuleWithReferences.js';
import { buildTaxZone } from '../../../../taxZones/adapter/prisma/calculations/buildTaxZone.js';
import { type PrismaTaxZoneWithAreas } from '../../../../taxZones/adapter/prisma/models/PrismaTaxZoneWithAreas.js';
import { type TaxScheduleFindQuery } from '../../../application/models/TaxScheduleFindQuery.js';
import { type TaxSchedulePersistenceOutputPort } from '../../../application/ports/TaxSchedulePersistenceOutputPort.js';
import { type TaxSchedule } from '../../../domain/models/TaxSchedule.js';
import { TaxScheduleWhereInputFromFindFiltersBuilder } from '../builders/TaxScheduleWhereInputFromFindFiltersBuilder.js';

const BY_NAME: [{ name: 'asc' }, { id: 'asc' }] = [
  { name: 'asc' },
  { id: 'asc' },
];

interface PrismaTaxSchedule extends PrismaStoreEntityRef {
  taxClasses: Pick<PrismaTaxClass, 'id'>[];
  taxes: PrismaTaxWithRelations[];
  taxRequirements: PrismaTaxRequirementWithSteps[];
  taxRules: PrismaTaxRuleWithReferences[];
  taxZones: PrismaTaxZoneWithAreas[];
}

function buildTaxSchedule(store: PrismaTaxSchedule): TaxSchedule {
  return {
    storeId: store.id,
    taxClassIds: store.taxClasses.map(
      ({ id }: Pick<PrismaTaxClass, 'id'>): string => id,
    ),
    taxes: store.taxes.map(buildTax),
    taxRequirements: store.taxRequirements.map(buildTaxRequirement),
    taxRules: store.taxRules.map(buildTaxRule),
    taxZones: store.taxZones.map(buildTaxZone),
  };
}

@injectable()
export class TaxSchedulePersistencePrismaAdapter implements TaxSchedulePersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxScheduleWhereInputBuilder: TaxScheduleWhereInputFromFindFiltersBuilder =
    new TaxScheduleWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  /** Reads everything from one snapshot, so the records agree. */
  public async findMany(query: TaxScheduleFindQuery): Promise<TaxSchedule[]> {
    try {
      const stores: PrismaTaxSchedule[] = await this.#prismaClient.$transaction(
        async (
          transaction: Prisma.TransactionClient,
        ): Promise<PrismaTaxSchedule[]> =>
          transaction.storeEntityRef.findMany({
            include: {
              taxClasses: { select: { id: true } },
              taxes: {
                include: { relations: { orderBy: { position: 'asc' } } },
                orderBy: BY_NAME,
              },
              taxRequirements: {
                include: { steps: { orderBy: { position: 'asc' } } },
                orderBy: BY_NAME,
              },
              taxRules: {
                include: taxRuleIncludes,
                orderBy: [{ tax_id: 'asc' }, { rank: 'asc' }],
                where: {
                  AND: [
                    {
                      OR: [
                        { valid_from: null },
                        { valid_from: { lte: query.validOn } },
                      ],
                    },
                    {
                      OR: [
                        { valid_to: null },
                        { valid_to: { gt: query.validOn } },
                      ],
                    },
                  ],
                },
              },
              taxZones: {
                include: { areas: { orderBy: { position: 'asc' } } },
                orderBy: BY_NAME,
              },
            },
            orderBy: { id: 'asc' },
            where: this.#taxScheduleWhereInputBuilder.build(query.filters),
          }),
        { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
      );

      return stores.map(buildTaxSchedule);
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findOne(
    query: TaxScheduleFindQuery,
  ): Promise<TaxSchedule | null> {
    const [taxSchedule]: TaxSchedule[] = await this.findMany(query);

    return taxSchedule ?? null;
  }
}

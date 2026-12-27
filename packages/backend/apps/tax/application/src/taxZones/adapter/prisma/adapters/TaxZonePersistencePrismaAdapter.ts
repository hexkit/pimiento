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
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyTaxZoneCommand } from '../../../application/models/CreateManyTaxZoneCommand.js';
import { type CreateTaxZoneCommand } from '../../../application/models/CreateTaxZoneCommand.js';
import { type DeleteManyTaxZoneCommand } from '../../../application/models/DeleteManyTaxZoneCommand.js';
import { type TaxZoneFindQuery } from '../../../application/models/TaxZoneFindQuery.js';
import { TaxZoneInUseError } from '../../../application/models/TaxZoneInUseError.js';
import { TaxZoneNotFoundError } from '../../../application/models/TaxZoneNotFoundError.js';
import { type UpdateTaxZoneCommand } from '../../../application/models/UpdateTaxZoneCommand.js';
import { type TaxZonePersistenceOutputPort } from '../../../application/ports/TaxZonePersistenceOutputPort.js';
import { type TaxZone } from '../../../domain/models/TaxZone.js';
import { type TaxZoneArea } from '../../../domain/models/TaxZoneArea.js';
import { TaxZoneWhereInputFromFindFiltersBuilder } from '../builders/TaxZoneWhereInputFromFindFiltersBuilder.js';
import { buildTaxZone } from '../calculations/buildTaxZone.js';
import { buildTaxZoneAreaCreateInputs } from '../calculations/buildTaxZoneAreaCreateInputs.js';
import { type PrismaTaxZoneWithAreas } from '../models/PrismaTaxZoneWithAreas.js';

@injectable()
export class TaxZonePersistencePrismaAdapter implements TaxZonePersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxZoneWhereInputBuilder: TaxZoneWhereInputFromFindFiltersBuilder =
    new TaxZoneWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyTaxZoneCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction([
        this.#prismaClient.taxZone.createMany({
          data: command.taxZones.map(
            (taxZone: CreateTaxZoneCommand): Prisma.TaxZoneCreateManyInput => ({
              id: taxZone.id,
              name: taxZone.name,
              store_id: command.storeId,
            }),
          ),
        }),
        this.#prismaClient.taxZoneArea.createMany({
          data: command.taxZones.flatMap(
            (
              taxZone: CreateTaxZoneCommand,
            ): Prisma.TaxZoneAreaCreateManyInput[] =>
              buildTaxZoneAreaCreateInputs(
                command.storeId,
                taxZone.id,
                taxZone.areas,
              ),
          ),
        }),
      ]);
    } catch (error: unknown) {
      throw buildPersistenceError(error, { foreignKey: StoreNotFoundError });
    }
  }

  public async deleteMany(command: DeleteManyTaxZoneCommand): Promise<void> {
    try {
      await this.#prismaClient.taxZone.deleteMany({
        where: this.#taxZoneWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw buildPersistenceError(error, { foreignKey: TaxZoneInUseError });
    }
  }

  public async findMany(query: TaxZoneFindQuery): Promise<TaxZone[]> {
    try {
      const taxZones: PrismaTaxZoneWithAreas[] =
        await this.#prismaClient.taxZone.findMany({
          ...buildPageArgs(query.pagination),
          include: { areas: { orderBy: { position: 'asc' } } },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
          where: this.#taxZoneWhereInputBuilder.build(query.filters),
        });

      return taxZones.map(buildTaxZone);
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findOne(query: TaxZoneFindQuery): Promise<TaxZone | null> {
    const [taxZone]: TaxZone[] = await this.findMany(query);

    return taxZone ?? null;
  }

  public async update(command: UpdateTaxZoneCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await transaction.taxZone.update({
            data: omitUndefined({ name: command.name }),
            where: { id: command.id, store_id: command.storeId },
          });

          if (command.areas !== undefined) {
            await this.#replaceAreas(transaction, command, command.areas);
          }
        },
      );
    } catch (error: unknown) {
      throw buildPersistenceError(error, { notFound: TaxZoneNotFoundError });
    }
  }

  async #replaceAreas(
    transaction: Prisma.TransactionClient,
    command: UpdateTaxZoneCommand,
    areas: readonly TaxZoneArea[],
  ): Promise<void> {
    await transaction.taxZoneArea.deleteMany({
      where: { tax_zone_id: command.id },
    });
    await transaction.taxZoneArea.createMany({
      data: buildTaxZoneAreaCreateInputs(command.storeId, command.id, areas),
    });
  }
}

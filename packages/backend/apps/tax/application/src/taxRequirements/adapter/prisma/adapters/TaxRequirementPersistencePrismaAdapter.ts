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
import { type CreateManyTaxRequirementCommand } from '../../../application/models/CreateManyTaxRequirementCommand.js';
import { type CreateTaxRequirementCommand } from '../../../application/models/CreateTaxRequirementCommand.js';
import { type DeleteManyTaxRequirementCommand } from '../../../application/models/DeleteManyTaxRequirementCommand.js';
import { type TaxRequirementFindQuery } from '../../../application/models/TaxRequirementFindQuery.js';
import { TaxRequirementInUseError } from '../../../application/models/TaxRequirementInUseError.js';
import { TaxRequirementNotFoundError } from '../../../application/models/TaxRequirementNotFoundError.js';
import { type UpdateTaxRequirementCommand } from '../../../application/models/UpdateTaxRequirementCommand.js';
import { type TaxRequirementPersistenceOutputPort } from '../../../application/ports/TaxRequirementPersistenceOutputPort.js';
import { type TaxRequirement } from '../../../domain/models/TaxRequirement.js';
import { type TaxRequirementStep } from '../../../domain/models/TaxRequirementStep.js';
import { TaxRequirementWhereInputFromFindFiltersBuilder } from '../builders/TaxRequirementWhereInputFromFindFiltersBuilder.js';
import { buildTaxRequirement } from '../calculations/buildTaxRequirement.js';
import { buildTaxRequirementStepCreateInputs } from '../calculations/buildTaxRequirementStepCreateInputs.js';
import { type PrismaTaxRequirementWithSteps } from '../models/PrismaTaxRequirementWithSteps.js';

@injectable()
export class TaxRequirementPersistencePrismaAdapter implements TaxRequirementPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #taxRequirementWhereInputBuilder: TaxRequirementWhereInputFromFindFiltersBuilder =
    new TaxRequirementWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyTaxRequirementCommand,
  ): Promise<void> {
    try {
      await this.#prismaClient.$transaction([
        this.#prismaClient.taxRequirement.createMany({
          data: command.taxRequirements.map(
            (
              taxRequirement: CreateTaxRequirementCommand,
            ): Prisma.TaxRequirementCreateManyInput => ({
              id: taxRequirement.id,
              name: taxRequirement.name,
              scope: taxRequirement.scope,
              store_id: command.storeId,
            }),
          ),
        }),
        this.#prismaClient.taxRequirementStep.createMany({
          data: command.taxRequirements.flatMap(
            (
              taxRequirement: CreateTaxRequirementCommand,
            ): Prisma.TaxRequirementStepCreateManyInput[] =>
              buildTaxRequirementStepCreateInputs(
                command.storeId,
                taxRequirement.id,
                taxRequirement.steps,
              ),
          ),
        }),
      ]);
    } catch (error: unknown) {
      throw buildPersistenceError(error, { foreignKey: StoreNotFoundError });
    }
  }

  public async deleteMany(
    command: DeleteManyTaxRequirementCommand,
  ): Promise<void> {
    try {
      await this.#prismaClient.taxRequirement.deleteMany({
        where: this.#taxRequirementWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw buildPersistenceError(error, {
        foreignKey: TaxRequirementInUseError,
      });
    }
  }

  public async findMany(
    query: TaxRequirementFindQuery,
  ): Promise<TaxRequirement[]> {
    try {
      const taxRequirements: PrismaTaxRequirementWithSteps[] =
        await this.#prismaClient.taxRequirement.findMany({
          ...buildPageArgs(query.pagination),
          include: { steps: { orderBy: { position: 'asc' } } },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
          where: this.#taxRequirementWhereInputBuilder.build(query.filters),
        });

      return taxRequirements.map(buildTaxRequirement);
    } catch (error: unknown) {
      throw buildPersistenceError(error, {});
    }
  }

  public async findOne(
    query: TaxRequirementFindQuery,
  ): Promise<TaxRequirement | null> {
    const [taxRequirement]: TaxRequirement[] = await this.findMany(query);

    return taxRequirement ?? null;
  }

  public async update(command: UpdateTaxRequirementCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transaction: Prisma.TransactionClient): Promise<void> => {
          await transaction.taxRequirement.update({
            data: omitUndefined({ name: command.name }),
            where: { id: command.id, store_id: command.storeId },
          });

          if (command.steps !== undefined) {
            await this.#replaceSteps(transaction, command, command.steps);
          }
        },
      );
    } catch (error: unknown) {
      throw buildPersistenceError(error, {
        notFound: TaxRequirementNotFoundError,
      });
    }
  }

  async #replaceSteps(
    transaction: Prisma.TransactionClient,
    command: UpdateTaxRequirementCommand,
    steps: readonly TaxRequirementStep[],
  ): Promise<void> {
    await transaction.taxRequirementStep.deleteMany({
      where: { tax_requirement_id: command.id },
    });
    await transaction.taxRequirementStep.createMany({
      data: buildTaxRequirementStepCreateInputs(
        command.storeId,
        command.id,
        steps,
      ),
    });
  }
}

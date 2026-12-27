import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type TaxRequirement } from '../../domain/models/TaxRequirement.js';
import { CreateManyTaxRequirementCommand } from '../models/CreateManyTaxRequirementCommand.js';
import { type CreateTaxRequirementCommand } from '../models/CreateTaxRequirementCommand.js';
import { DeleteManyTaxRequirementCommand } from '../models/DeleteManyTaxRequirementCommand.js';
import { TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import { TaxRequirementNotFoundError } from '../models/TaxRequirementNotFoundError.js';
import { type TaxRequirementToCreate } from '../models/TaxRequirementToCreate.js';
import { UpdateTaxRequirementCommand } from '../models/UpdateTaxRequirementCommand.js';

@injectable()
export class TaxRequirementManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
  }

  public async createMany(
    storeId: string,
    taxRequirements: readonly TaxRequirementToCreate[],
  ): Promise<TaxRequirement[]> {
    const command: CreateManyTaxRequirementCommand =
      new CreateManyTaxRequirementCommand({
        storeId,
        taxRequirements: taxRequirements.map(
          (
            taxRequirement: TaxRequirementToCreate,
          ): CreateTaxRequirementCommand => ({
            ...taxRequirement,
            id: this.#uuidV4Generator.generate(),
          }),
        ),
      });

    await this.#commandBus.send(command);

    const ids: string[] = command.taxRequirements.map(
      (taxRequirement: CreateTaxRequirementCommand): string =>
        taxRequirement.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyTaxRequirementCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteManyTaxRequirementCommand(properties),
    );
  }

  public async findMany(
    properties: TaxRequirementFindQuery,
  ): Promise<TaxRequirement[]> {
    return this.#queryBus.send<TaxRequirement[]>(
      new TaxRequirementFindQuery(properties),
    );
  }

  public async findOne(
    properties: TaxRequirementFindQuery,
  ): Promise<TaxRequirement | null> {
    const [taxRequirement]: TaxRequirement[] = await this.findMany(properties);

    return taxRequirement ?? null;
  }

  public async update(
    properties: UpdateTaxRequirementCommand,
  ): Promise<TaxRequirement> {
    await this.#commandBus.send(new UpdateTaxRequirementCommand(properties));

    const updatedTaxRequirement: TaxRequirement | null = await this.findOne({
      filters: { ids: [properties.id], storeIds: [properties.storeId] },
      pagination: undefined,
    });

    if (updatedTaxRequirement === null) {
      throw new TaxRequirementNotFoundError();
    }

    return updatedTaxRequirement;
  }
}

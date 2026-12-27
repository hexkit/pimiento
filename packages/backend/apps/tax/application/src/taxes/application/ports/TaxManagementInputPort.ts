import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type Tax } from '../../domain/models/Tax.js';
import { CreateManyTaxCommand } from '../models/CreateManyTaxCommand.js';
import { type CreateTaxCommand } from '../models/CreateTaxCommand.js';
import { DeleteManyTaxCommand } from '../models/DeleteManyTaxCommand.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import { type TaxToCreate } from '../models/TaxToCreate.js';
import { UpdateTaxCommand } from '../models/UpdateTaxCommand.js';

@injectable()
export class TaxManagementInputPort {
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
    taxes: readonly TaxToCreate[],
  ): Promise<Tax[]> {
    const command: CreateManyTaxCommand = new CreateManyTaxCommand({
      storeId,
      taxes: taxes.map((tax: TaxToCreate): CreateTaxCommand => ({
        ...tax,
        id: this.#uuidV4Generator.generate(),
      })),
    });

    await this.#commandBus.send(command);

    const ids: string[] = command.taxes.map(
      (tax: CreateTaxCommand): string => tax.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(properties: DeleteManyTaxCommand): Promise<void> {
    await this.#commandBus.send(new DeleteManyTaxCommand(properties));
  }

  public async findMany(properties: TaxFindQuery): Promise<Tax[]> {
    return this.#queryBus.send<Tax[]>(new TaxFindQuery(properties));
  }

  public async findOne(properties: TaxFindQuery): Promise<Tax | null> {
    const [tax]: Tax[] = await this.findMany(properties);

    return tax ?? null;
  }

  public async update(properties: UpdateTaxCommand): Promise<Tax> {
    await this.#commandBus.send(new UpdateTaxCommand(properties));

    const updatedTax: Tax | null = await this.findOne({
      filters: { ids: [properties.id], storeIds: [properties.storeId] },
      pagination: undefined,
    });

    if (updatedTax === null) {
      throw new TaxNotFoundError();
    }

    return updatedTax;
  }
}

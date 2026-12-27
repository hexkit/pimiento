import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type TaxClass } from '../../domain/models/TaxClass.js';
import { CreateManyTaxClassCommand } from '../models/CreateManyTaxClassCommand.js';
import { type CreateTaxClassCommand } from '../models/CreateTaxClassCommand.js';
import { DeleteManyTaxClassCommand } from '../models/DeleteManyTaxClassCommand.js';
import { TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import { TaxClassNotFoundError } from '../models/TaxClassNotFoundError.js';
import { type TaxClassToCreate } from '../models/TaxClassToCreate.js';
import { UpdateTaxClassCommand } from '../models/UpdateTaxClassCommand.js';

@injectable()
export class TaxClassManagementInputPort {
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
    taxClasses: readonly TaxClassToCreate[],
  ): Promise<TaxClass[]> {
    const command: CreateManyTaxClassCommand = new CreateManyTaxClassCommand({
      storeId,
      taxClasses: taxClasses.map(
        (taxClass: TaxClassToCreate): CreateTaxClassCommand => ({
          ...taxClass,
          id: this.#uuidV4Generator.generate(),
        }),
      ),
    });

    await this.#commandBus.send(command);

    const ids: string[] = command.taxClasses.map(
      (taxClass: CreateTaxClassCommand): string => taxClass.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyTaxClassCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyTaxClassCommand(properties));
  }

  public async findMany(properties: TaxClassFindQuery): Promise<TaxClass[]> {
    return this.#queryBus.send<TaxClass[]>(new TaxClassFindQuery(properties));
  }

  public async findOne(
    properties: TaxClassFindQuery,
  ): Promise<TaxClass | null> {
    const [taxClass]: TaxClass[] = await this.findMany(properties);

    return taxClass ?? null;
  }

  public async update(properties: UpdateTaxClassCommand): Promise<TaxClass> {
    await this.#commandBus.send(new UpdateTaxClassCommand(properties));

    const updatedTaxClass: TaxClass | null = await this.findOne({
      filters: { ids: [properties.id], storeIds: [properties.storeId] },
      pagination: undefined,
    });

    if (updatedTaxClass === null) {
      throw new TaxClassNotFoundError();
    }

    return updatedTaxClass;
  }
}

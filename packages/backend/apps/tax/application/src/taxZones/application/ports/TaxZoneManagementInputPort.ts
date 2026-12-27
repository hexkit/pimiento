import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type TaxZone } from '../../domain/models/TaxZone.js';
import { CreateManyTaxZoneCommand } from '../models/CreateManyTaxZoneCommand.js';
import { type CreateTaxZoneCommand } from '../models/CreateTaxZoneCommand.js';
import { DeleteManyTaxZoneCommand } from '../models/DeleteManyTaxZoneCommand.js';
import { TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import { TaxZoneNotFoundError } from '../models/TaxZoneNotFoundError.js';
import { type TaxZoneToCreate } from '../models/TaxZoneToCreate.js';
import { UpdateTaxZoneCommand } from '../models/UpdateTaxZoneCommand.js';

@injectable()
export class TaxZoneManagementInputPort {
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
    taxZones: readonly TaxZoneToCreate[],
  ): Promise<TaxZone[]> {
    const command: CreateManyTaxZoneCommand = new CreateManyTaxZoneCommand({
      storeId,
      taxZones: taxZones.map(
        (taxZone: TaxZoneToCreate): CreateTaxZoneCommand => ({
          ...taxZone,
          id: this.#uuidV4Generator.generate(),
        }),
      ),
    });

    await this.#commandBus.send(command);

    const ids: string[] = command.taxZones.map(
      (taxZone: CreateTaxZoneCommand): string => taxZone.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(properties: DeleteManyTaxZoneCommand): Promise<void> {
    await this.#commandBus.send(new DeleteManyTaxZoneCommand(properties));
  }

  public async findMany(properties: TaxZoneFindQuery): Promise<TaxZone[]> {
    return this.#queryBus.send<TaxZone[]>(new TaxZoneFindQuery(properties));
  }

  public async findOne(properties: TaxZoneFindQuery): Promise<TaxZone | null> {
    const [taxZone]: TaxZone[] = await this.findMany(properties);

    return taxZone ?? null;
  }

  public async update(properties: UpdateTaxZoneCommand): Promise<TaxZone> {
    await this.#commandBus.send(new UpdateTaxZoneCommand(properties));

    const updatedTaxZone: TaxZone | null = await this.findOne({
      filters: { ids: [properties.id], storeIds: [properties.storeId] },
      pagination: undefined,
    });

    if (updatedTaxZone === null) {
      throw new TaxZoneNotFoundError();
    }

    return updatedTaxZone;
  }
}

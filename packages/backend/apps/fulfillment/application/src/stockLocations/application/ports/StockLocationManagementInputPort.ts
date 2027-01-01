import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type StockLocation } from '../../domain/models/StockLocation.js';
import { CreateManyStockLocationCommand } from '../models/CreateManyStockLocationCommand.js';
import { type CreateStockLocationCommand } from '../models/CreateStockLocationCommand.js';
import { DeleteManyStockLocationCommand } from '../models/DeleteManyStockLocationCommand.js';
import { StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { type StockLocationToCreate } from '../models/StockLocationToCreate.js';
import { type StockLocationToUpdate } from '../models/StockLocationToUpdate.js';
import { UpdateStockLocationCommand } from '../models/UpdateStockLocationCommand.js';

@injectable()
export class StockLocationManagementInputPort {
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
    stockLocations: readonly StockLocationToCreate[],
  ): Promise<StockLocation[]> {
    const command: CreateManyStockLocationCommand =
      new CreateManyStockLocationCommand(
        stockLocations.map(
          (
            stockLocation: StockLocationToCreate,
          ): CreateStockLocationCommand => ({
            address: stockLocation.address,
            id: this.#uuidV4Generator.generate(),
            name: stockLocation.name,
            storeId: stockLocation.storeId,
          }),
        ),
      );

    await this.#commandBus.send(command);

    return this.#queryBus.send<StockLocation[]>(
      new StockLocationFindQuery({
        filters: {
          ids: command.stockLocations.map(
            (stockLocation: CreateStockLocationCommand): string =>
              stockLocation.id,
          ),
        },
      }),
    );
  }

  public async deleteMany(
    properties: DeleteManyStockLocationCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyStockLocationCommand(properties));
  }

  public async findMany(
    properties: StockLocationFindQuery,
  ): Promise<StockLocation[]> {
    return this.#queryBus.send<StockLocation[]>(
      new StockLocationFindQuery(properties),
    );
  }

  public async findOne(
    properties: StockLocationFindQuery,
  ): Promise<StockLocation | null> {
    const [stockLocation]: StockLocation[] = await this.findMany(properties);

    return stockLocation ?? null;
  }

  public async update(
    stockLocation: StockLocationToUpdate,
  ): Promise<StockLocation> {
    await this.#commandBus.send(new UpdateStockLocationCommand(stockLocation));

    const updatedStockLocation: StockLocation | null = await this.findOne({
      filters: {
        ids: [stockLocation.id],
        storeIds: [stockLocation.storeId],
      },
      pagination: undefined,
    });

    if (updatedStockLocation === null) {
      throw new StockLocationNotFoundError();
    }

    return updatedStockLocation;
  }
}

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { type CreateFulfillmentSetCommand } from '../models/CreateFulfillmentSetCommand.js';
import { CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import { DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import { type FulfillmentSetToCreate } from '../models/FulfillmentSetToCreate.js';

@injectable()
export class FulfillmentSetManagementInputPort {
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
    fulfillmentSets: readonly FulfillmentSetToCreate[],
  ): Promise<FulfillmentSet[]> {
    const command: CreateManyFulfillmentSetCommand =
      new CreateManyFulfillmentSetCommand(
        fulfillmentSets.map(
          (
            fulfillmentSet: FulfillmentSetToCreate,
          ): CreateFulfillmentSetCommand => ({
            id: this.#uuidV4Generator.generate(),
            name: fulfillmentSet.name,
            storeId: fulfillmentSet.storeId,
          }),
        ),
      );

    await this.#commandBus.send(command);

    return this.#queryBus.send<FulfillmentSet[]>(
      new FulfillmentSetFindQuery({
        filters: {
          ids: command.fulfillmentSets.map(
            (fulfillmentSet: CreateFulfillmentSetCommand): string =>
              fulfillmentSet.id,
          ),
        },
      }),
    );
  }

  public async deleteMany(
    properties: DeleteManyFulfillmentSetCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteManyFulfillmentSetCommand(properties),
    );
  }

  public async findMany(
    properties: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet[]> {
    return this.#queryBus.send<FulfillmentSet[]>(
      new FulfillmentSetFindQuery(properties),
    );
  }

  public async findOne(
    properties: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet | null> {
    const [fulfillmentSet]: FulfillmentSet[] = await this.findMany(properties);

    return fulfillmentSet ?? null;
  }
}

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { CreateManyShippingOptionCommand } from '../models/CreateManyShippingOptionCommand.js';
import { type CreateShippingOptionCommand } from '../models/CreateShippingOptionCommand.js';
import { DeleteManyShippingOptionCommand } from '../models/DeleteManyShippingOptionCommand.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import { type ShippingOptionsToCreate } from '../models/ShippingOptionsToCreate.js';
import { type ShippingOptionToCreate } from '../models/ShippingOptionToCreate.js';
import { type ShippingOptionToUpdate } from '../models/ShippingOptionToUpdate.js';
import { UpdateShippingOptionCommand } from '../models/UpdateShippingOptionCommand.js';

@injectable()
export class ShippingOptionManagementInputPort {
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
    properties: ShippingOptionsToCreate,
  ): Promise<ShippingOption[]> {
    const command: CreateManyShippingOptionCommand =
      new CreateManyShippingOptionCommand({
        shippingOptions: properties.shippingOptions.map(
          (
            shippingOption: ShippingOptionToCreate,
          ): CreateShippingOptionCommand => ({
            ...shippingOption,
            id: this.#uuidV4Generator.generate(),
          }),
        ),
        storeId: properties.storeId,
      });

    await this.#commandBus.send(command);

    return this.#queryBus.send<ShippingOption[]>(
      new ShippingOptionFindQuery({
        filters: {
          ids: command.shippingOptions.map(
            (shippingOption: CreateShippingOptionCommand): string =>
              shippingOption.id,
          ),
        },
      }),
    );
  }

  public async deleteMany(
    properties: DeleteManyShippingOptionCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteManyShippingOptionCommand(properties),
    );
  }

  public async findMany(
    properties: ShippingOptionFindQuery,
  ): Promise<ShippingOption[]> {
    return this.#queryBus.send<ShippingOption[]>(
      new ShippingOptionFindQuery(properties),
    );
  }

  public async findOne(
    properties: ShippingOptionFindQuery,
  ): Promise<ShippingOption | null> {
    const [shippingOption]: ShippingOption[] = await this.findMany(properties);

    return shippingOption ?? null;
  }

  public async update(
    shippingOption: ShippingOptionToUpdate,
  ): Promise<ShippingOption> {
    await this.#commandBus.send(
      new UpdateShippingOptionCommand(shippingOption),
    );

    const updatedShippingOption: ShippingOption | null = await this.findOne({
      filters: {
        ids: [shippingOption.id],
        shippingProfileIds: [shippingOption.shippingProfileId],
        storeIds: [shippingOption.storeId],
      },
      pagination: undefined,
    });

    if (updatedShippingOption === null) {
      throw new ShippingOptionNotFoundError();
    }

    return updatedShippingOption;
  }
}

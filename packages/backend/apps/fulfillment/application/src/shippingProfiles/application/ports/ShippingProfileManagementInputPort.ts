import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';
import { CreateManyShippingProfileCommand } from '../models/CreateManyShippingProfileCommand.js';
import { type CreateShippingProfileCommand } from '../models/CreateShippingProfileCommand.js';
import { DeleteManyShippingProfileCommand } from '../models/DeleteManyShippingProfileCommand.js';
import { ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../models/ShippingProfileNotFoundError.js';
import { type ShippingProfileToCreate } from '../models/ShippingProfileToCreate.js';
import { type ShippingProfileToUpdate } from '../models/ShippingProfileToUpdate.js';
import { UpdateShippingProfileCommand } from '../models/UpdateShippingProfileCommand.js';

@injectable()
export class ShippingProfileManagementInputPort {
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
    shippingProfiles: readonly ShippingProfileToCreate[],
  ): Promise<ShippingProfile[]> {
    const command: CreateManyShippingProfileCommand =
      new CreateManyShippingProfileCommand(
        shippingProfiles.map(
          (
            shippingProfile: ShippingProfileToCreate,
          ): CreateShippingProfileCommand => ({
            id: this.#uuidV4Generator.generate(),
            name: shippingProfile.name,
            storeId: shippingProfile.storeId,
          }),
        ),
      );

    await this.#commandBus.send(command);

    return this.#queryBus.send<ShippingProfile[]>(
      new ShippingProfileFindQuery({
        filters: {
          ids: command.shippingProfiles.map(
            (shippingProfile: CreateShippingProfileCommand): string =>
              shippingProfile.id,
          ),
        },
      }),
    );
  }

  public async deleteMany(
    properties: DeleteManyShippingProfileCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteManyShippingProfileCommand(properties),
    );
  }

  public async findMany(
    properties: ShippingProfileFindQuery,
  ): Promise<ShippingProfile[]> {
    return this.#queryBus.send<ShippingProfile[]>(
      new ShippingProfileFindQuery(properties),
    );
  }

  public async findOne(
    properties: ShippingProfileFindQuery,
  ): Promise<ShippingProfile | null> {
    const [shippingProfile]: ShippingProfile[] =
      await this.findMany(properties);

    return shippingProfile ?? null;
  }

  public async update(
    shippingProfile: ShippingProfileToUpdate,
  ): Promise<ShippingProfile> {
    await this.#commandBus.send(
      new UpdateShippingProfileCommand(shippingProfile),
    );

    const updatedShippingProfile: ShippingProfile | null = await this.findOne({
      filters: {
        ids: [shippingProfile.id],
        storeIds: [shippingProfile.storeId],
      },
      pagination: undefined,
    });

    if (updatedShippingProfile === null) {
      throw new ShippingProfileNotFoundError();
    }

    return updatedShippingProfile;
  }
}

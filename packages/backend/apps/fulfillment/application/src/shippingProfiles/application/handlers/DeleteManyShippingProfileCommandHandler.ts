import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';
import { DeleteManyShippingProfileCommand } from '../models/DeleteManyShippingProfileCommand.js';
import { ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../models/ShippingProfileNotFoundError.js';
import {
  type ShippingProfileEventOutputPort,
  shippingProfileEventOutputPortIdentifier,
} from '../ports/ShippingProfileEventOutputPort.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../ports/ShippingProfilePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyShippingProfileCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyShippingProfileCommandHandler implements CqrsCommandHandler<DeleteManyShippingProfileCommand> {
  readonly #shippingProfileEventOutputPort: ShippingProfileEventOutputPort;
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;

  constructor(
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
    @inject(shippingProfileEventOutputPortIdentifier)
    shippingProfileEventOutputPort: ShippingProfileEventOutputPort,
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
  ) {
    this.#shippingProfileEventOutputPort = shippingProfileEventOutputPort;
    this.#shippingProfilePersistenceOutputPort =
      shippingProfilePersistenceOutputPort;
    this.#shippingOptionRemovalService = shippingOptionRemovalService;
  }

  public async handle(
    command: DeleteManyShippingProfileCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    const shippingProfiles: ShippingProfile[] =
      await this.#findShippingProfilesOfStore(command);

    await this.#shippingOptionRemovalService.removeMany({
      shippingProfileIds: command.ids,
    });

    await this.#shippingProfilePersistenceOutputPort.deleteMany(command);

    await this.#shippingProfileEventOutputPort.publishDeleted(
      shippingProfiles.map(
        (shippingProfile: ShippingProfile): string => shippingProfile.id,
      ),
    );
  }

  async #findShippingProfilesOfStore(
    command: DeleteManyShippingProfileCommand,
  ): Promise<ShippingProfile[]> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new ShippingProfileNotFoundError();
    }

    const shippingProfiles: ShippingProfile[] =
      await this.#shippingProfilePersistenceOutputPort.findMany(
        new ShippingProfileFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (shippingProfiles.length < countDistinctIds(command.ids)) {
      throw new ShippingProfileNotFoundError();
    }

    return shippingProfiles;
  }
}

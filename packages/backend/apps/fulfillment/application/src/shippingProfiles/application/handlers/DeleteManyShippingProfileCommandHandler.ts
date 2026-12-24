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
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../ports/ShippingProfilePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyShippingProfileCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyShippingProfileCommandHandler implements CqrsCommandHandler<DeleteManyShippingProfileCommand> {
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;

  constructor(
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
  ) {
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

    await this.#assertShippingProfilesOfStore(command);

    await this.#shippingOptionRemovalService.removeMany({
      shippingProfileIds: command.ids,
    });

    await this.#shippingProfilePersistenceOutputPort.deleteMany(command);
  }

  async #assertShippingProfilesOfStore(
    command: DeleteManyShippingProfileCommand,
  ): Promise<void> {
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
  }
}

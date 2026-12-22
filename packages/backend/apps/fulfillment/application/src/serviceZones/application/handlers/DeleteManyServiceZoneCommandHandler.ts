import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';

@CommandHandler({
  command: DeleteManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyServiceZoneCommandHandler implements CqrsCommandHandler<DeleteManyServiceZoneCommand> {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;
  readonly #serviceZoneScopeService: ServiceZoneScopeService;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
    @inject(ServiceZoneScopeService)
    serviceZoneScopeService: ServiceZoneScopeService,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
    this.#serviceZoneScopeService = serviceZoneScopeService;
  }

  public async handle(command: DeleteManyServiceZoneCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#serviceZoneScopeService.assertFulfillmentSetsOfStore(
      command.storeId,
      [command.fulfillmentSetId],
    );

    await this.#serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
      command.fulfillmentSetId,
      command.ids,
    );

    await this.#serviceZonePersistenceOutputPort.deleteMany(command);
  }
}

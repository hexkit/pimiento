import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyServiceZoneCommandHandler {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
  }

  public async handle(command: DeleteManyServiceZoneCommand): Promise<void> {
    await this.#serviceZonePersistenceOutputPort.deleteMany(command);
  }
}

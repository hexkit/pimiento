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
  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    private readonly serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {}

  public async handle(command: DeleteManyServiceZoneCommand): Promise<void> {
    await this.serviceZonePersistenceOutputPort.deleteMany(command);
  }
}

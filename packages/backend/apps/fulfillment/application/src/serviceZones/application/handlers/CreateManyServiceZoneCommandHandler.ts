import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyServiceZoneCommandHandler {
  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    private readonly serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {}

  public async handle(command: CreateManyServiceZoneCommand): Promise<void> {
    await this.serviceZonePersistenceOutputPort.createMany(command);
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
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
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
    @inject(ServiceZoneScopeService)
    serviceZoneScopeService: ServiceZoneScopeService,
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
    this.#serviceZoneScopeService = serviceZoneScopeService;
    this.#shippingOptionRemovalService = shippingOptionRemovalService;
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

    await this.#shippingOptionRemovalService.removeMany({
      serviceZoneIds: command.ids,
    });

    await this.#serviceZonePersistenceOutputPort.deleteMany(command);
  }
}

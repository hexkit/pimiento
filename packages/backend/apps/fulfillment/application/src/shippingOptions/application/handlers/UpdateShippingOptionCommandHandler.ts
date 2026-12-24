import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import {
  type PriceSetOutputPort,
  priceSetOutputPortIdentifier,
} from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { UpdateShippingOptionCommand } from '../models/UpdateShippingOptionCommand.js';
import {
  type ShippingOptionPersistenceOutputPort,
  shippingOptionPersistenceOutputPortIdentifier,
} from '../ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionScopeService } from '../services/ShippingOptionScopeService.js';

@CommandHandler({
  command: UpdateShippingOptionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateShippingOptionCommandHandler implements CqrsCommandHandler<UpdateShippingOptionCommand> {
  readonly #priceSetOutputPort: PriceSetOutputPort;
  readonly #shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort;
  readonly #shippingOptionScopeService: ShippingOptionScopeService;

  constructor(
    @inject(priceSetOutputPortIdentifier)
    priceSetOutputPort: PriceSetOutputPort,
    @inject(shippingOptionPersistenceOutputPortIdentifier)
    shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort,
    @inject(ShippingOptionScopeService)
    shippingOptionScopeService: ShippingOptionScopeService,
  ) {
    this.#priceSetOutputPort = priceSetOutputPort;
    this.#shippingOptionPersistenceOutputPort =
      shippingOptionPersistenceOutputPort;
    this.#shippingOptionScopeService = shippingOptionScopeService;
  }

  public async handle(command: UpdateShippingOptionCommand): Promise<void> {
    const shippingOptions: ShippingOption[] =
      await this.#shippingOptionScopeService.findShippingOptionsOfShippingProfile(
        command.storeId,
        command.shippingProfileId,
        [command.id],
      );

    if (command.serviceZoneId !== undefined) {
      await this.#shippingOptionScopeService.assertServiceZonesOfStore(
        command.storeId,
        [command.serviceZoneId],
      );
    }

    if (command.priceSet !== undefined) {
      for (const shippingOption of shippingOptions) {
        await this.#priceSetOutputPort.update({
          id: shippingOption.priceSetId,
          prices: command.priceSet.prices,
        });
      }
    }

    await this.#shippingOptionPersistenceOutputPort.update(command);
  }
}

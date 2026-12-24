import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';
import {
  type PriceSetOutputPort,
  priceSetOutputPortIdentifier,
} from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { CreateManyShippingOptionCommand } from '../models/CreateManyShippingOptionCommand.js';
import { type CreateShippingOptionCommand } from '../models/CreateShippingOptionCommand.js';
import { type PricedShippingOption } from '../models/PricedShippingOption.js';
import {
  type ShippingOptionPersistenceOutputPort,
  shippingOptionPersistenceOutputPortIdentifier,
} from '../ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionScopeService } from '../services/ShippingOptionScopeService.js';

@CommandHandler({
  command: CreateManyShippingOptionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyShippingOptionCommandHandler implements CqrsCommandHandler<CreateManyShippingOptionCommand> {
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

  public async handle(command: CreateManyShippingOptionCommand): Promise<void> {
    if (command.shippingOptions.length === 0) {
      return;
    }

    await this.#shippingOptionScopeService.assertShippingProfilesOfStore(
      command.storeId,
      command.shippingOptions.map(
        (shippingOption: CreateShippingOptionCommand): string =>
          shippingOption.shippingProfileId,
      ),
    );

    await this.#shippingOptionScopeService.assertServiceZonesOfStore(
      command.storeId,
      command.shippingOptions.map(
        (shippingOption: CreateShippingOptionCommand): string =>
          shippingOption.serviceZoneId,
      ),
    );

    const priceSetIds: string[] = await this.#priceSetOutputPort.createMany(
      command.shippingOptions.map(
        (shippingOption: CreateShippingOptionCommand): PriceSetToCreate =>
          shippingOption.priceSet,
      ),
    );

    try {
      await this.#shippingOptionPersistenceOutputPort.createMany(
        this.#toPricedShippingOptions(command, priceSetIds),
      );
    } catch (error: unknown) {
      await this.#deletePriceSetsIgnoringFailure(priceSetIds);

      throw error;
    }
  }

  async #deletePriceSetsIgnoringFailure(
    priceSetIds: readonly string[],
  ): Promise<void> {
    try {
      await this.#priceSetOutputPort.deleteMany(priceSetIds);
    } catch {
      return;
    }
  }

  #toPricedShippingOptions(
    command: CreateManyShippingOptionCommand,
    priceSetIds: readonly string[],
  ): PricedShippingOption[] {
    return command.shippingOptions.map(
      (
        shippingOption: CreateShippingOptionCommand,
        index: number,
      ): PricedShippingOption => ({
        id: shippingOption.id,
        name: shippingOption.name,
        priceSetId: priceSetIds[index] as string,
        serviceZoneId: shippingOption.serviceZoneId,
        shippingProfileId: shippingOption.shippingProfileId,
        storeId: command.storeId,
      }),
    );
  }
}

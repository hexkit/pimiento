import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyShippingOptionCommand } from '../models/DeleteManyShippingOptionCommand.js';
import { ShippingOptionRemovalService } from '../services/ShippingOptionRemovalService.js';
import { ShippingOptionScopeService } from '../services/ShippingOptionScopeService.js';

@CommandHandler({
  command: DeleteManyShippingOptionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyShippingOptionCommandHandler implements CqrsCommandHandler<DeleteManyShippingOptionCommand> {
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;
  readonly #shippingOptionScopeService: ShippingOptionScopeService;

  constructor(
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
    @inject(ShippingOptionScopeService)
    shippingOptionScopeService: ShippingOptionScopeService,
  ) {
    this.#shippingOptionRemovalService = shippingOptionRemovalService;
    this.#shippingOptionScopeService = shippingOptionScopeService;
  }

  public async handle(command: DeleteManyShippingOptionCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#shippingOptionRemovalService.remove(
      await this.#shippingOptionScopeService.findShippingOptionsOfShippingProfile(
        command.storeId,
        command.shippingProfileId,
        command.ids,
      ),
    );
  }
}
